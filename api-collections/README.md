
# WhatsApp API Collections

This directory contains organized HTTP collections for testing the WhatsApp API for the multi-instance service.

## 📁 Folder Structure

```
api-collections/
├── global/
│   └── global-endpoints.http       # Mode information and global endpoints
├── multi-instance/
│   └── multi-endpoints.http        # Multi-instance management endpoints
├── postman_collection.json         # Postman collection for GUI testing
├── http-client.env.json            # Environment variables for HTTP clients
├── integration-tests.http          # Complete workflow testing
└── README.md                       # This file
```

## 🚀 Quick Start

1. Verify capabilities: `GET http://localhost:3000/api/v1/mode` (always multi).
2. Use `multi-instance/multi-endpoints.http` and `multi-instance/webhook-history.http`.
3. Run `integration-tests.http` with a dedicated test account only (its cleanup deletes the test instance).

QR requests return JSON by default; open the same QR URL in a browser or send `Accept: text/html` for the scan-ready image.

## 📝 Using the Collections

### Visual Studio Code / IntelliJ IDEA
1. Install the REST Client extension
2. Open any `.http` file
3. Click "Send Request" above each HTTP request
4. Variables from `http-client.env.json` will be automatically loaded

### Postman
1. Import the `postman_collection.json` file into Postman
2. The collection includes:
   - 🌐 Global Endpoints
   - 🏢 Multi-Instance Management endpoints (including 🔌 Plugin Management)
3. Set up the environment variables (`base_url`, `phone_number`, etc.)

### Thunder Client
1. Import the requests manually or use the Postman collection
2. Set up environment variables as needed

## 🔧 Environment Variables

The `http-client.env.json` file contains environment-specific variables:

```json
{
  "development": {
    "base_url": "http://localhost:3000",
    "phone_number": "628123456789",
    "test_phone": "628111222333",
    "test_group_id": "120363042123456789@g.us"
  }
}
```

### Available Variables:
- `{{base_url}}` - API base URL
- `{{phone_number}}` - Primary instance phone number
- `{{test_phone}}` - Test recipient phone number
- `{{test_group_id}}` - Test WhatsApp group ID
- `{{webhook_id}}` - Webhook ID for webhook management endpoints

## 📋 Testing Workflows

### Basic Testing Flow:
1. **Check Mode**: Run global endpoint to verify current mode
2. **Health Check**: Test ping/status endpoints
3. **Core Functionality**: Test messaging endpoints
4. **Error Handling**: Test invalid requests
5. **Cleanup**: Remove test data

### Integration Testing:
Run the `integration-tests.http` file which includes:
- Mode verification
- Complete multi-instance workflow
- Error handling tests
- Cleanup procedures

## 🛠️ Customization

### Adding New Tests:
1. Choose the appropriate folder based on the endpoint's functionality
2. Follow the existing format and naming conventions
3. Add proper comments and error test cases
4. Update environment variables if needed

## 🎨 Collection Features

- **Clear Organization**: Endpoints grouped by functionality
- **Comprehensive Coverage**: All endpoints with examples and error cases
- **Environment Support**: Variables for easy configuration
- **Integration Testing**: Complete workflow validation
- **Error Testing**: Comprehensive error scenario coverage

## 📚 Additional Resources

- Postman Collection: `./postman_collection.json`
- Application Configuration: `../.env`
