<div align="center">
  <img src="logo.svg" alt="Whisper API Logo" width="120" height="120">
  
  # Whisper API
  
  **A RESTful WhatsApp messaging API built with Express.js and Baileys library for seamless WhatsApp integration.**
  
  ⚡ *Think of it as a developer-friendly WhatsApp messaging gateway — similar to how Stripe provides APIs for payments.*
 
  ![Last Commit](https://img.shields.io/github/last-commit/ibnusyawall/whisper-api)
  ![Stars](https://img.shields.io/github/stars/ibnusyawall/whisper-api)
  [![Node.js](https://img.shields.io/badge/Node.js-v20+-green)](https://nodejs.org/en)
  [![Express.js](https://img.shields.io/badge/Express.js-v5.1+-blue)](https://expressjs.com/)
  [![Baileys](https://img.shields.io/badge/Baileys-v6.7+-purple)](https://github.com/WhiskeySockets/Baileys/)
  [![License](https://img.shields.io/badge/License-MIT-yellow)](https://github.com/ibnusyawall/whisper-api/blob/main/LICENSE)
  [![CodeFactor](https://www.codefactor.io/repository/github/ibnusyawall/whisper-api/badge)](https://www.codefactor.io/repository/github/ibnusyawall/whisper-api)
</div>

## Features

- 🏓 **Ping/Pong** - Health check endpoint
- 📊 **Status Check** - WhatsApp connection status monitoring
- 📨 **Send Message** - Send text messages to personal chats
- 👥 **Send Group Message** - Send messages to WhatsApp groups
- 🔗 **Webhooks** - Real-time event notifications via HTTP webhooks
- 🏢 **Multi-Instance** - Manage multiple WhatsApp instances simultaneously
- 🔌 **Plugin Management** - Per-instance plugin configuration and control
- 📋 **Logging** - Comprehensive logging for all activities
- 🔧 **Modular Structure** - Clean, maintainable, and scalable code structure

## Use Cases

Whisper API is designed to help developers integrate WhatsApp messaging into their systems without directly managing WhatsApp Web sessions.

Common use cases include:

- WhatsApp notification systems
- Customer support automation
- CRM integrations
- AI agents and chat automation
- SaaS messaging gateways
- Internal automation tools

## Installation

1. Clone the repository:
```bash
git clone https://github.com/ibnusyawall/whisper-api.git
cd whisper-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Configure your `.env` file with the required variables (see Environment Variables section below).

5. Set up the database (MongoDB with Prisma):
```bash
# Generate Prisma client
npx prisma generate

# Push database schema to MongoDB
npx prisma db push
```

6. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

For comprehensive API documentation, including all available endpoints, request/response examples, and testing collections, please refer to:

📚 **[API Collections Documentation](api-collections/README.md)**

Whisper runs exclusively as a multi-instance service, even when managing a single account.

Key endpoint categories:
- **Global Endpoints**: Capability discovery (`GET /api/v1/mode`, always `multi`) and global webhook history
- **Instance Management**: Creation, QR pairing, status, logs, messaging, webhooks and plugin configuration

### Upgrading from legacy/hybrid

The old single-instance endpoints and runtime have been removed. Remove `WHATSAPP_MODE` from your environment. Existing multi-instance sessions remain in `auth/<phone>/` and need no migration. If you still have a root legacy session, stop all Whisper processes, disable sandbox cleanup, back up auth/database, and follow the [offline migration guide](scripts/README.md#offline-legacy-to-multi-instance-migration) before starting the upgraded service. The multi-instance runtime never migrates or removes root auth files automatically. Keep scheduled sandbox cleanup disabled.

| Removed endpoint | Use instead |
|---|---|
| `GET /api/v1/ping` | `GET /api/v1/instances/{phone}/ping` |
| `GET /api/v1/status` | `GET /api/v1/instances/{phone}/status` |
| `GET /api/v1/logs` | `GET /api/v1/instances/{phone}/logs` |
| `POST /api/v1/message` | `POST /api/v1/instances/{phone}/send-message` (body: `to`, `message`) |
| `POST /api/v1/message/group` | `POST /api/v1/instances/{phone}/send-group-message` (body: `groupId`, `message`) |

## First Time Setup

1. Configure `DATABASE_URL`, set `NODE_ENV=production` and `SANDBOX_MODE=false` for persistent sessions, and disable any scheduled sandbox cleanup.
2. Set up the database: `npx prisma generate && npx prisma db push`
3. Start the server: `npm start` or `npm run dev`
4. Create a WhatsApp instance: `POST /api/v1/instances`
5. Open `GET /api/v1/instances/{phone}/qr` in a browser and scan the QR.
6. Check instance status: `GET /api/v1/instances/{phone}/status`
7. Send messages using the instance-specific endpoints.

### Quick Test Commands
```bash
# Check current mode
curl http://localhost:3000/api/v1/mode

# Create instance (multi-instance mode)
curl -X POST http://localhost:3000/api/v1/instances \
  -H "Content-Type: application/json" \
  -d '{"phone":"628123456789","name":"My Instance"}'

# Get QR code (multi-instance mode)
curl http://localhost:3000/api/v1/instances/628123456789/qr
```

## Project Structure

```
src/
├── app.js                 # Main application file
├── config/                # Configuration files
│   └── whatsapp-proxy.config.js # Optional HTTP proxy
├── controllers/           # Request handlers
│   ├── instance.controller.js # Multi-instance management
│   ├── mode.controller.js    # Mode information handler
│   └── webhook.controller.js # Webhook management
├── core/                  # Core system components
│   ├── connection-recovery.core.js # Reconnect scheduling
│   └── plugin-manager.core.js # Plugin management system
├── database/              # Database connection and setup
│   └── prisma.js         # Prisma client configuration
├── plugins/              # Optional features as plugins
│   ├── admin-commands.plugin.js
│   ├── anti-mention.plugin.js
│   └── welcome-group.plugin.js
├── routes/               # API route definitions
│   └── index.js         # Main routing configuration
├── services/             # Business logic and services
│   ├── instanceLogService.js        # Instance logging service
│   ├── instanceService.js           # Instance management service
│   ├── messageService.js           # Message handling service
│   ├── webhookService.js           # Webhook management service
│   └── whatsappInstanceManager.service.js # Multi-instance manager
└── utils/                # Utility functions
    ├── instance-runtime-logger.js # Per-instance runtime diagnostics
    └── logger.js         # Winston logger utility

api-collections/          # API testing collections
├── global/              # Global endpoint tests
├── multi-instance/      # Multi-instance endpoint tests
├── postman_collection.json # Postman collection
└── README.md           # API documentation

auth/                    # Baileys authentication files
logs/                    # Application logs
prisma/                  # Prisma database schema
├── schema.prisma       # Database schema definition
tests/                   # Test files
├── database tests and setup
```

## Environment Variables

Configure the following environment variables in your `.env` file:

### Required Variables

```bash
# Server Configuration
PORT=3000                    # Port number for the server (default: 3000)
NODE_ENV=production          # Environment mode: development, production

# Database Configuration (Required)
DATABASE_URL="mongodb://localhost:27017/whisper-api"
                            # MongoDB connection string for Prisma
                            # Format: mongodb://[username:password@]host[:port]/database
                            # Example: mongodb://user:pass@localhost:27017/whisper-api

# Sandbox Configuration (disable scheduled cleanup for persistent sessions)
SANDBOX_MODE=false

# Logging Configuration
LOG_LEVEL=info              # Logging level: error, warn, info, debug
DEBUG=true                  # Enable verbose debug output: true, false
```

### Environment Variable Details

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `3000` | No |
| `NODE_ENV` | Application environment | `production` | No |
| `DATABASE_URL` | MongoDB connection string | - | Yes |
| `SANDBOX_MODE` | Sandbox mode (disable scheduled cleanup for persistent sessions) | `true` | No |
| `LOG_LEVEL` | Logging verbosity | `info` | No |
| `DEBUG` | Debug mode toggle | `false` | No |

### Database Setup

For multi-instance functionality, a MongoDB database with **replica set support** is required. This is essential for Prisma to handle transactions and ensure data consistency. You can either use a cloud provider that supports replica sets or set one up locally using Docker.

**Important Note:** Standard single-node MongoDB instances (like the default `mongo:latest` Docker image) will **not** work for multi-instance mode due to the lack of replica set functionality.

#### Option 1: MongoDB Atlas (Recommended)

MongoDB Atlas provides free-tier clusters with replica sets enabled by default. This is the easiest and most reliable way to get started.

1.  **Create a free cluster** on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2.  **Get your connection string** (e.g., `mongodb+srv://user:pass@cluster.mongodb.net/whisper-api`).
3.  **Update `DATABASE_URL`** in your `.env` file.

#### Option 2: Local Docker with Replica Set

You can run a local MongoDB replica set using the provided Docker Compose file. This is ideal for development and testing.

1.  **Ensure you have Docker and Docker Compose installed.**
2.  **Run the following command** to start a single-node replica set:

    ```bash
    docker-compose up -d
    ```

3.  **Update your `DATABASE_URL`** to use the local replica set:

    ```bash
    DATABASE_URL="mongodb://localhost:27017/whisper-api?replicaSet=rs0&directConnection=true"
    ```

4.  **Stop the replica set** when you're done:

    ```bash
    docker-compose down
    ```

This setup provides a complete, isolated environment for running the database with the required replica set configuration.

## Phone Number Format

- Format: `628123456789` (with country code 62 for Indonesia)
- Numbers starting with `0` will be automatically formatted
- Example: `08123456789` → `628123456789`

## Group ID Format

- Group IDs typically end with `@g.us`
- Example: `120363042123456789@g.us`
- Can be obtained from WhatsApp logs or other tools

## Logging

- Logs are stored in the `logs/` directory
- `app.log` - all application logs
- `error.log` - error logs only
- Automatic log rotation (5MB per file, max 10 files)
- MongoDB `instance_logs` stores per-instance Baileys error/fatal diagnostics, WebSocket warnings and unexpected connection closures. Read them with `GET /api/v1/instances/{phone}/logs?level=error` (or `level=warn`).
- The runtime log queue is bounded and batched; on overload or database failure it reports dropped diagnostics in application logs without blocking reconnect. Raw library console output is not attributed to an instance. No raw Baileys objects or stacks are persisted by the runtime logger.
- Instance logs are not automatically pruned in persistent mode; monitor database growth and apply your retention policy before a large deployment.

## Error Handling

The API returns standardized error responses:

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message",
  "timestamp": "2025-07-13T10:00:00.000Z"
}
```

## Deployment

### Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Deploy
railway login
railway init
railway up
```

### Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Render
1. Connect your GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Deploy

### VPS/Traditional Hosting
```bash
# Using PM2 for process management
npm install -g pm2
pm2 start src/app.js --name whisper-api
pm2 startup
pm2 save
```

## Usage Examples

### Using cURL

```bash
# Health check
curl -X GET http://localhost:3000/api/v1/instances/628123456789/ping

# Send message
curl -X POST http://localhost:3000/api/v1/instances/628123456789/send-message \
  -H "Content-Type: application/json" \
  -d '{"to":"628111222333","message":"Hello World!"}'

# Check status
curl -X GET http://localhost:3000/api/v1/instances/628123456789/status
```

### Using JavaScript/Node.js

```javascript
const axios = require('axios');

// Send message
const sendMessage = async () => {
  try {
    const response = await axios.post('http://localhost:3000/api/v1/instances/628123456789/send-message', {
      to: '628111222333',
      message: 'Hello from Whisper API!'
    });
    console.log(response.data);
  } catch (error) {
    console.error(error.response.data);
  }
};
```

## Notes

### General Notes
- All instances use the same multi-instance API contract.
- Keep the server running to maintain WhatsApp connections
- All API responses follow a consistent format with `success`, `data`, and `message` fields

### Instances
- Requires MongoDB database connection for instance management
- Each instance has its own authentication state stored in `auth/<phone>/`; instance metadata is stored in MongoDB
- QR codes are retrieved via API endpoints (`/api/v1/instances/{phone}/qr`)
- Multiple WhatsApp instances can run simultaneously
- Instance data persists between server restarts
- Webhooks can be configured per instance for real-time notifications

### Webhooks
- Configure webhooks per instance for different events
- Supported events: `message_received`, `message_sent`, `connection_status`, etc.
- Webhook URLs should be publicly accessible HTTPS endpoints

### Database
- MongoDB is required for multi-instance functionality
- Prisma ORM handles database operations
- Run `npx prisma db push` to sync schema changes
- Database stores instances, webhooks, messages, and logs

## Common Issues

### 1. QR Code Issues

- QR code not generated: Check if instance exists with `GET /api/v1/instances/{phone}/status`
- QR returns 400 if no QR is available, including when already connected
- QR code expired: Refresh the endpoint to retrieve the current QR; restart the instance only if needed

### 2. Connection and Message Issues

- Instance not connecting: Check instance status with `GET /api/v1/instances/{phone}/status`
- Messages failing: Ensure instance is in `connected` state before sending
- Multiple instances failing: Check database connection and MongoDB availability
- Webhook not receiving events: Verify webhook URL is accessible and uses HTTPS

### 3. Database Issues
- Connection failed: Verify `DATABASE_URL` in `.env` file
- Schema out of sync: Run `npx prisma db push` to update database schema
- Migration errors: Run `npx prisma generate` followed by `npx prisma db push`
- MongoDB not accessible: Ensure MongoDB is running and accessible at the specified URL

### 4. Server and Configuration Issues
- Port already in use: Change `PORT` in `.env` or kill existing processes with `lsof -ti:3000 | xargs kill -9`
- Legacy endpoints return 404; use the instance-specific routes listed above
- Environment variables not loaded: Ensure `.env` file exists and is properly formatted
- Service instability: Check logs in `logs/` directory for detailed error information

### 5. Performance Issues
- High memory usage: Monitor instance count and consider restarting instances periodically
- Slow response times: Check database performance and consider adding indexes
- Rate limiting: WhatsApp may limit message sending; implement delays between messages
- Log file size: Configure log rotation or clear old logs from `logs/` directory

### 6. Development and Testing Issues
- API endpoints not working: Check the instance-specific route and status
- CORS errors: Configure CORS settings if accessing from browser applications
- Authentication errors: Ensure proper headers and request format as per API documentation
- Webhook testing: Use tools like ngrok for local webhook testing with public HTTPS URLs

## Use Cases

Whisper API is designed to help developers integrate WhatsApp messaging into their systems without directly managing WhatsApp Web sessions.

Common use cases include:

- WhatsApp notification systems
- Customer support automation
- CRM integrations
- AI agents and chat automation
- SaaS messaging gateways
- Internal automation tools

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Disclaimer

This project is for educational and development purposes. Please ensure you comply with WhatsApp's Terms of Service when using this API.

## Support

If you found this project helpful, please give it a ⭐ star!

For issues and questions, please create an issue in the GitHub repository.
