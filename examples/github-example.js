/**
 * Example usage of the MCP client with the GitHub MCP server
 */

import { McpClient } from '../src/index.js';

// Configure the client with the GitHub MCP server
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
                GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_TOKEN || "<YOUR_TOKEN>"
            }
        }
    }
};

// Main function to demonstrate the client
async function main() {
    // Create a client instance
    const client = new McpClient(config);

    try {
        console.log("Connecting to MCP servers...");
        await client.connect();
        console.log("Connected successfully!");

        // List available tools
        console.log("\nListing available tools for GitHub server:");
        const tools = await client.listTools("github");
        console.log(JSON.stringify(tools, null, 2));

        // List available resources
        console.log("\nListing available resources for GitHub server:");
        const resources = await client.listResources("github");
        console.log(JSON.stringify(resources, null, 2));

        // List available resource templates
        console.log("\nListing available resource templates for GitHub server:");
        const templates = await client.listResourceTemplates("github");
        console.log(JSON.stringify(templates, null, 2));

        // Example of calling a tool (uncomment and modify as needed)
        /*
        console.log("\nCalling 'search_repositories' tool:");
        const searchResult = await client.callTool("github", "search_repositories", {
            query: "language:javascript stars:>1000"
        });
        console.log(JSON.stringify(searchResult, null, 2));
        */

        // Example of accessing a resource (uncomment and modify as needed)
        /*
        console.log("\nAccessing a resource:");
        const resource = await client.getResource("github", "resource://uri");
        console.log(JSON.stringify(resource, null, 2));
        */
    } catch (error) {
        console.error("Error:", error.message);
    } finally {
        // Disconnect from servers
        if (client.isConnected()) {
            console.log("\nDisconnecting from MCP servers...");
            await client.disconnect();
            console.log("Disconnected successfully!");
        }
    }
}

// Run the example
main().catch(console.error);
