/**
 * Example of loading MCP configuration from a file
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

// Main function to demonstrate loading configuration from a file
async function main() {
    try {
        console.log(`Loading configuration from ${configPath}...`);
        const config = await loadConfigFromFile(configPath);
        console.log('Configuration loaded successfully!');

        // Display the loaded configuration (without sensitive data)
        const sanitizedConfig = JSON.parse(JSON.stringify(config));
        for (const [serverName, serverConfig] of Object.entries(sanitizedConfig.mcpServers)) {
            if (serverConfig.env) {
                for (const key in serverConfig.env) {
                    if (key.includes('TOKEN') || key.includes('KEY') || key.includes('SECRET')) {
                        serverConfig.env[key] = '********';
                    }
                }
            }
        }
        console.log('\nLoaded configuration:');
        console.log(JSON.stringify(sanitizedConfig, null, 2));

        // Create a client with the loaded configuration
        console.log('\nCreating MCP client with loaded configuration...');
        const client = new McpClient(config);

        // Connect to servers (commented out to avoid actual connection)
        /*
        console.log('\nConnecting to MCP servers...');
        await client.connect();
        console.log('Connected successfully!');
        
        // Disconnect from servers
        console.log('\nDisconnecting from MCP servers...');
        await client.disconnect();
        console.log('Disconnected successfully!');
        */

        console.log('\nExample completed successfully!');
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Run the example
main().catch(console.error);
