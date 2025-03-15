# Simple MCP Client

A simple JavaScript client for the Model Context Protocol (MCP).

## Overview

This client allows JavaScript applications to interact with MCP servers, which provide additional tools and resources. The client is designed to be easily integrated with web interfaces in the future.

## Features

- Configure and connect to MCP servers
- List available tools and resources
- Call tools and access resources
- Promise-based API
- Designed for future web interface integration

## Project Structure

```
simple-mcp-client/
├── package.json          # Project configuration
├── README.md             # Main documentation
├── src/                  # Source code
│   ├── index.js          # Main entry point
│   ├── client.js         # Main client API
│   ├── config.js         # Configuration manager
│   ├── protocol.js       # Protocol implementation
│   └── server-manager.js # Server connection manager
├── examples/             # Example usage
│   ├── README.md         # Examples documentation
│   ├── github-example.js # GitHub MCP server example
│   ├── load-config-example.js # Loading config from file example
│   └── mcp-config.json   # Example configuration file
└── test-config.js        # Simple configuration test
```

## Installation

```bash
pnpm install
```

## Usage

### Basic Usage

```javascript
import { McpClient } from './src/index.js';

// Configure the client
const config = {
  mcpServers: {
    github: {
      command: "docker",
      args: [
        "run",
        "-i",
        "--rm",
        "-e",
        "GITHUB_PERSONAL_ACCESS_TOKEN",
        "mcp/github"
      ],
      env: {
        GITHUB_PERSONAL_ACCESS_TOKEN: "<YOUR_TOKEN>"
      }
    }
  }
};

// Create a client instance
const client = new McpClient(config);

// Connect to servers
await client.connect();

// List available tools
const tools = await client.listTools("github");
console.log(tools);

// Call a tool
const result = await client.callTool("github", "toolName", { param1: "value1" });
console.log(result);

// Access a resource
const resource = await client.getResource("github", "resource://uri");
console.log(resource);

// Disconnect
await client.disconnect();
```

### Loading Configuration from a File

```javascript
import { McpClient } from './src/index.js';
import { loadConfigFromFile } from './src/config.js';

// Load configuration from a file
const config = await loadConfigFromFile('./config.json');

// Create a client instance
const client = new McpClient(config);

// Connect to servers
await client.connect();

// Use the client...

// Disconnect
await client.disconnect();
```

## API Reference

### McpClient

The main client class for interacting with MCP servers.

#### Constructor

```javascript
const client = new McpClient(config);
```

#### Methods

- `connect()` - Connect to all configured MCP servers
- `disconnect()` - Disconnect from all MCP servers
- `isConnected()` - Check if the client is connected
- `listTools(serverName)` - List available tools for a server
- `callTool(serverName, toolName, args)` - Call a tool on a server
- `listResources(serverName)` - List available resources for a server
- `listResourceTemplates(serverName)` - List available resource templates for a server
- `getResource(serverName, uri)` - Get a resource from a server

### Configuration

The client configuration follows this structure:

```javascript
{
  "mcpServers": {
    "serverName": {
      "command": "executable",
      "args": ["arg1", "arg2"],
      "env": {
        "ENV_VAR1": "value1"
      }
    }
  }
}
```

## Examples

See the [examples directory](./examples) for more detailed examples:

1. **GitHub Example** - Demonstrates using the client with the GitHub MCP server
2. **Load Configuration Example** - Shows how to load configuration from a file
3. **Test Server Connection** - Utility to test connection to an MCP server
4. **Initialize New Project** - Script to bootstrap a new MCP client project

You can use the initialization script to create a new project based on this client:

```bash
node examples/init-project.js my-mcp-project
```

## Future Enhancements

- Web interface integration
- Support for more MCP server types
- Enhanced error handling and logging
- Connection pooling and management
- Authentication mechanisms

## License

MIT
