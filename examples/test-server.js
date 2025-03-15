/**
 * Test script for verifying an MCP server connection
 * 
 * Usage:
 *   node examples/test-server.js <server-name>
 * 
 * Example:
 *   node examples/test-server.js github
 */

import { McpClient } from '../src/index.js';
import { loadConfigFromFile } from '../src/config.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the configuration file
const configPath = path.join(__dirname, 'mcp-config.json');

// Get the server name from command line arguments
const serverName = process.argv[2];

if (!serverName) {
    console.error('Error: Server name is required');
    console.error('Usage: node examples/test-server.js <server-name>');
    console.error('Example: node examples/test-server.js github');
    process.exit(1);
}

// Main function to test the MCP server connection
async function main() {
    try {
        console.log(`Loading configuration from ${configPath}...`);
        const config = await loadConfigFromFile(configPath);

        // Check if the server exists in the configuration
        if (!config.mcpServers[serverName]) {
            console.error(`Error: Server '${serverName}' not found in configuration`);
            console.error(`Available servers: ${Object.keys(config.mcpServers).join(', ')}`);
            process.exit(1);
        }

        console.log(`Testing connection to MCP server '${serverName}'...`);

        // Create a client with the loaded configuration
        const client = new McpClient(config);

        // Connect to the server
        console.log('Connecting...');
        await client.connect();
        console.log('Connected successfully!');

        // List available tools
        console.log('\nListing available tools:');
        const tools = await client.listTools(serverName);
        if (tools.length === 0) {
            console.log('No tools available');
        } else {
            console.log(`Found ${tools.length} tools:`);
            for (const tool of tools) {
                console.log(`- ${tool.name}: ${tool.description || 'No description'}`);
            }
        }

        // List available resources
        console.log('\nListing available resources:');
        const resources = await client.listResources(serverName);
        if (resources.length === 0) {
            console.log('No resources available');
        } else {
            console.log(`Found ${resources.length} resources:`);
            for (const resource of resources) {
                console.log(`- ${resource.uri}: ${resource.name || 'No name'}`);
            }
        }

        // List available resource templates
        console.log('\nListing available resource templates:');
        const templates = await client.listResourceTemplates(serverName);
        if (templates.length === 0) {
            console.log('No resource templates available');
        } else {
            console.log(`Found ${templates.length} resource templates:`);
            for (const template of templates) {
                console.log(`- ${template.uriTemplate}: ${template.name || 'No name'}`);
            }
        }

        // Disconnect from the server
        console.log('\nDisconnecting...');
        await client.disconnect();
        console.log('Disconnected successfully!');

        console.log('\nTest completed successfully!');
    } catch (error) {
        console.error('\nError:', error.message);
        process.exit(1);
    }
}

// Run the test
main().catch(console.error);
