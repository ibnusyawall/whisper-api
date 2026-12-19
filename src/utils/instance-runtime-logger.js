const logger = require('./logger');
const instanceLogService = require('../services/instanceLogService');

const MAX_PENDING = 100;
const BATCH_SIZE = 50;
const FLUSH_DELAY = 250;
const LOSS_WARNING_INTERVAL = 60000;

// Only persist diagnostic text and codes, never the full Baileys log object.
const sanitize = value => typeof value === 'string'
    ? value.slice(0, 2048)
        .replace(/[\u0000-\u001f\u007f]/g, ' ')
        .replace(/https?:\/\/[^\s]+/gi, '[url]')
        .replace(/\b(?:Bearer|Basic)\s+[^\s]+/gi, '[authorization]')
        .replace(/\b(?:password|token|secret|authorization|api[_-]?key)\s*[:=]\s*[^\s,;]+/gi, '[redacted]')
        .replace(/\b\d+(?::\d+)?@[\w.-]+/g, '[jid]')
        .replace(/[A-Za-z0-9+/_=-]{64,}/g, '[redacted]')
    : '';

const formatDiagnostic = (data, msg) => {
    const error = data?.err || data?.error || data;
    const summary = sanitize(typeof msg === 'string' ? msg : typeof data === 'string' ? data : data?.msg);
    const detail = sanitize(typeof error === 'string' ? error : error?.message);
    const code = error?.output?.statusCode ?? error?.statusCode ?? error?.code;
    const safeCode = typeof code === 'number' || (typeof code === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(code))
        ? String(code) : '';
    return [summary, detail !== summary ? detail : '', safeCode ? `code=${safeCode}` : '']
        .filter(Boolean).join(' | ') || 'Unspecified runtime error';
};

// A bounded, best-effort queue per instance. Database writes never block socket callbacks.
class InstanceRuntimeLogger {
    constructor(instanceId, phone) {
        this.instanceId = instanceId;
        this.phone = phone;
        this.pending = [];
        this.timer = null;
        this.inFlight = null;
        this.stopped = false;
        this.lastLossWarning = 0;

        this.baileys = {
            level: 'error',
            trace: () => {},
            debug: () => {},
            info: () => {},
            warn: () => {},
            error: (data, msg) => this.record('error', 'Baileys', data, msg),
            fatal: (data, msg) => this.record('error', 'Baileys Fatal', data, msg),
            child: () => this.baileys
        };
    }

    record(level, source, data, msg) {
        if (this.stopped) return;
        const message = `[${source}] ${formatDiagnostic(data, msg)}`;
        logger[level](`[${this.phone}] ${message}`);
        if (this.pending.length >= MAX_PENDING) {
            this.warnLoss('queue full; runtime diagnostics dropped');
            return;
        }

        this.pending.push({ instanceId: this.instanceId, level, message, timestamp: new Date() });
        this.schedule();
    }

    schedule() {
        if (this.stopped || this.timer || this.inFlight || !this.pending.length) return;
        this.timer = setTimeout(() => {
            this.timer = null;
            this.flush();
        }, FLUSH_DELAY);
        this.timer.unref();
    }

    flush() {
        const batch = this.pending.splice(0, BATCH_SIZE);
        if (!batch.length || this.stopped) return;
        this.inFlight = Promise.resolve()
            .then(() => instanceLogService.createMany(batch))
            .catch(() => this.warnLoss(`database write failed; ${batch.length} runtime diagnostics dropped`))
            .finally(() => {
                this.inFlight = null;
                this.schedule();
            });
    }

    warnLoss(reason) {
        const now = Date.now();
        if (now - this.lastLossWarning < LOSS_WARNING_INTERVAL) return;
        this.lastLossWarning = now;
        logger.warn(`[${this.phone}] Instance runtime logging: ${reason}`);
    }

    // Explicit deletion discards pending diagnostics and waits for the current batch.
    async stop() {
        this.stopped = true;
        clearTimeout(this.timer);
        this.timer = null;
        this.pending = [];
        await this.inFlight;
    }
}

module.exports = InstanceRuntimeLogger;
