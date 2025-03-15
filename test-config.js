/**
 * Simple test script to verify the MCP client configuration loading
 */

import { validateConfig } from './src/config.js';

// Sample configuration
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

try {
    // Validate the configuration
    const validatedConfig = validateConfig(config);
    console.log("Configuration is valid!");
    console.log("Configured servers:", Object.keys(validatedConfig.mcpServers).join(", "));
} catch (error) {
    console.error("Configuration error:", error.message);
}
