// Offline, non-destructive migration of an existing legacy Baileys session.
const fs = require('node:fs');
const path = require('node:path');
const { parseArgs } = require('node:util');

const root = path.resolve(__dirname, '..');
require('dotenv').config({ path: path.join(root, '.env') });

async function main() {
    const { values } = parseArgs({
        options: {
            phone: { type: 'string' },
            name: { type: 'string', default: 'Migrated legacy instance' },
            apply: { type: 'boolean', default: false }
        }
    });
    const phone = values.phone;
    if (!phone || !/^[1-9]\d{6,14}$/.test(phone)) {
        throw new Error('Use --phone with the international number (digits only).');
    }
    if (process.env.WHATSAPP_MODE !== 'multi' || process.env.SANDBOX_MODE !== 'false') {
        throw new Error('Set WHATSAPP_MODE=multi and SANDBOX_MODE=false before migration.');
    }
    const auth = path.join(root, 'auth');
    const target = path.join(auth, phone);
    if (!fs.lstatSync(auth).isDirectory()) {
        throw new Error('The legacy auth path must be a real directory.');
    }
    if (fs.readdirSync(auth).includes(phone)) {
        throw new Error('Destination already exists. Refusing to overwrite auth.');
    }

    const entries = fs.readdirSync(auth, { withFileTypes: true });
    const files = entries.filter(entry => entry.isFile() && entry.name.endsWith('.json'));
    if (!files.some(entry => entry.name === 'creds.json')) {
        throw new Error('Legacy auth/creds.json is missing.');
    }
    const credentials = JSON.parse(fs.readFileSync(path.join(auth, 'creds.json'), 'utf8'));
    const match = /^(\d+)(?::\d+)?@s\.whatsapp\.net$/.exec(credentials.me?.id || '');
    if (!match || match[1] !== phone) {
        throw new Error('Could not verify the legacy account matches --phone. No changes made.');
    }

    const prisma = require('../src/database/prisma');
    try {
        const existing = await prisma.instance.findUnique({ where: { phone }, select: { id: true } });
        if (existing) throw new Error('A database instance already exists. Refusing to overwrite it.');
        console.log('Validated legacy session and empty destination (' + files.length + ' auth files).');
        if (!values.apply) {
            console.log('Dry run only. Stop ALL Whisper processes and disable sandbox cleanup before using --apply.');
            return;
        }
        // The operator must stop the old process first; never pair two sockets with these credentials.
        fs.mkdirSync(target, { mode: 0o700 });
        for (const entry of files) {
            const destination = path.join(target, entry.name);
            fs.copyFileSync(path.join(auth, entry.name), destination, fs.constants.COPYFILE_EXCL);
            fs.chmodSync(destination, 0o600);
        }
        await prisma.instance.create({
            data: { phone, name: values.name, status: 'connecting' },
            select: { id: true }
        });
        console.log('Session copied; instance registered. Original auth retained. Start Whisper in multi mode.');
    } finally {
        await prisma.$disconnect();
    }
}

main().catch(error => {
    // Do not dump credentials, Prisma query arguments or a database connection URI.
    const safeMessage = error.code || (error.name === 'SyntaxError' ? 'Invalid legacy JSON' :
        error.name === 'Error' && !error.message.includes('prisma') ? error.message : error.name);
    console.error('Migration stopped: ' + safeMessage);
    console.error('No existing auth is deleted automatically. Inspect any newly copied destination before retrying.');
    process.exitCode = 1;
});
