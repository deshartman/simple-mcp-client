# MCP Client Examples

This directory contains examples demonstrating how to use the Simple MCP Client.

## Available Examples

### 1. GitHub Example (`github-example.js`)

Demonstrates how to use the MCP client with the GitHub MCP server.

```bash
node examples/github-example.js
```

Note: You need to set the `GITHUB_TOKEN` environment variable or replace `<YOUR_TOKEN>` in the example with your GitHub personal access token.

### 2. Load Configuration Example (`load-config-example.js`)

Demonstrates how to load an MCP configuration from a file.

```bash
node examples/load-config-example.js
```

This example loads the configuration from `mcp-config.json` and creates an MCP client with it.

### 3. Test Server Connection (`test-server.js`)

A utility script to test the connection to an MCP server and list its available tools and resources.

```bash
node examples/test-server.js <server-name>
```

Example:
```bash
node examples/test-server.js github
```

This script is useful for verifying that your MCP server configuration is working correctly.

### 4. Initialize New Project (`init-project.js`)

A utility script to initialize a new MCP client project based on this client.

```bash
node examples/init-project.js <project-directory>
```

Example:
```bash
node examples/init-project.js my-mcp-project
```

This script creates a new directory with the basic structure and files needed for an MCP client project. It copies the core client files, creates a configuration directory, and sets up a simple example.

## Configuration Example

The `mcp-config.json` file provides a template for configuring MCP servers. You can use this as a starting point for your own configuration.

Example configuration:

```json
{
  "mcpServers": {
    "github": {
      "command": "docker",
      "args": [
        "run",
        "-i",
        "--rm",
        "-e",
        "GITHUB_PERSONAL_ACCESS_TOKEN",
        "mcp/github"
      ],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "<YOUR_TOKEN>"
      }
    }
  }
}
```

## Running the Examples

1. Make sure you have installed the dependencies:

```bash
pnpm install
```

2. Run the desired example:

```bash
node examples/load-config-example.js
```

## Notes

- The examples are designed to demonstrate the API and functionality of the MCP client.
- Some examples have commented-out sections that you can uncomment to test additional functionality.
- Replace placeholder tokens and keys with your actual credentials before running the examples.
