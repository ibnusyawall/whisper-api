require('dotenv').config();

const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const logger = require('./utils/logger');
const instanceManager = require('./services/whatsappInstanceManager.service');
const routes = require('./routes');


const app = express();
const PORT = process.env.PORT || 3000;

// Handle graceful shutdown
process.on('SIGINT', () => {
    logger.info('👋 Shutting down gracefully...');
    process.exit(0);
});

app.use(express.static(path.join(__dirname, '../public')));

// Middleware
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                ...helmet.contentSecurityPolicy.getDefaultDirectives(),
                "script-src": ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
                "img-src": ["'self'", "data:", "https:", "http:"],
            },
        },
    })
);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom morgan format with winston
app.use(morgan('combined', {
    stream: {
        write: (message) => {
            logger.info(message.trim());
        }
    }
}));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Mount all routes (docs and API)
app.use(routes);

// Error handling middleware
app.use((err, req, res, next) => {
    logger.error('Unhandled error:', err);
    res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: err.message
    });
});

// 404 handler
app.use((req, res) => {
    logger.warn(`404 - Route not found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        error: 'Route not found'
    });
});

// Multi-instance is the only runtime. An old environment value cannot enable legacy sockets.
const initializeServices = async () => {
    try {
        if (process.env.WHATSAPP_MODE && process.env.WHATSAPP_MODE.toLowerCase() !== 'multi') {
            logger.warn('WHATSAPP_MODE is obsolete; only multi-instance operation is supported. See the offline legacy migration guide.');
        }
        logger.info('🔄 Initializing multi-instance manager...');
        await instanceManager.initialize();
        logger.info('✅ Multi-instance manager initialized');
    } catch (error) {
        logger.error('❌ Error initializing WhatsApp services:', error);
    }
};

// Start server
app.listen(PORT, async () => {
    logger.info(`🚀 Server running on port ${PORT}`);
    logger.info(`📱 WhatsApp API server started`);

    // Initialize services after server starts
    await initializeServices();
});

module.exports = app;
