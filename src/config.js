/**
 * Configuration manager for MCP servers
 */

import fs from 'fs/promises';

/**
 * Validates an MCP server configuration
 * @param {string} serverName - The name of the server
 * @param {object} serverConfig - The server configuration object
 * @throws {Error} If the configuration is invalid
 */
function validateServerConfig(serverName, serverConfig) {
    if (!serverConfig.command) {
        throw new Error(`Missing 'command' for MCP server '${serverName}'`);
    }

    if (!Array.isArray(serverConfig.args)) {
        throw new Error(`'args' must be an array for MCP server '${serverName}'`);
    }

    if (serverConfig.env && typeof serverConfig.env !== 'object') {
        throw new Error(`'env' must be an object for MCP server '${serverName}'`);
    }
}

/**
 * Validates the entire MCP configuration
 * @param {object} config - The MCP configuration object
 * @throws {Error} If the configuration is invalid
 */
export function validateConfig(config) {
    if (!config.mcpServers || typeof config.mcpServers !== 'object') {
        throw new Error("Configuration must contain an 'mcpServers' object");
    }

    for (const [serverName, serverConfig] of Object.entries(config.mcpServers)) {
        validateServerConfig(serverName, serverConfig);
    }

    return config;
}

/**
 * Loads an MCP configuration from a file
 * @param {string} filePath - Path to the configuration file
 * @returns {Promise<object>} The loaded and validated configuration
 * @throws {Error} If the file cannot be read or the configuration is invalid
 */
export async function loadConfigFromFile(filePath) {
    try {
        const fileContent = await fs.readFile(filePath, 'utf-8');
        const config = JSON.parse(fileContent);
        return validateConfig(config);
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`Invalid JSON in configuration file: ${error.message}`);
        }
        throw new Error(`Failed to load configuration file: ${error.message}`);
    }
}
