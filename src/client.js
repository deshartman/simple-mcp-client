/**
 * Main MCP client implementation
 */

import { validateConfig } from './config.js';
import { ServerManager } from './server-manager.js';
import {
    createListToolsRequest,
    createCallToolRequest,
    createListResourcesRequest,
    createListResourceTemplatesRequest,
    createReadResourceRequest
} from './protocol.js';

/**
 * Main MCP client class
 */
export class McpClient {
    /**
     * Create an MCP client
     * @param {object} config - The MCP configuration
     */
    constructor(config) {
        this.config = validateConfig(config);
        this.serverManager = new ServerManager(this.config);
        this.connected = false;
    }

    /**
     * Connect to all configured MCP servers
     * @returns {Promise<void>} A promise that resolves when all connections are established
     * @throws {Error} If any connection fails
     */
    async connect() {
        if (this.connected) {
            return;
        }

        await this.serverManager.connectAll();
        this.connected = true;
    }

    /**
     * Disconnect from all MCP servers
     * @returns {Promise<void>} A promise that resolves when all connections are closed
     */
    async disconnect() {
        if (!this.connected) {
            return;
        }

        await this.serverManager.disconnectAll();
        this.connected = false;
    }

    /**
     * Check if the client is connected
     * @returns {boolean} True if the client is connected, false otherwise
     */
    isConnected() {
        return this.connected;
    }

    /**
     * List available tools for a server
     * @param {string} serverName - The name of the server
     * @returns {Promise<Array>} A promise that resolves with the list of available tools
     * @throws {Error} If the server is not found or the request fails
     */
    async listTools(serverName) {
        this.ensureConnected();

        const server = this.serverManager.getServer(serverName);
        const request = createListToolsRequest();
        const response = await server.sendRequest(request);

        return response.tools || [];
    }

    /**
     * Call a tool on a server
     * @param {string} serverName - The name of the server
     * @param {string} toolName - The name of the tool to call
     * @param {object} args - The arguments to pass to the tool
     * @returns {Promise<object>} A promise that resolves with the tool result
     * @throws {Error} If the server is not found or the request fails
     */
    async callTool(serverName, toolName, args = {}) {
        this.ensureConnected();

        const server = this.serverManager.getServer(serverName);
        const request = createCallToolRequest(toolName, args);
        const response = await server.sendRequest(request);

        return response;
    }

    /**
     * List available resources for a server
     * @param {string} serverName - The name of the server
     * @returns {Promise<Array>} A promise that resolves with the list of available resources
     * @throws {Error} If the server is not found or the request fails
     */
    async listResources(serverName) {
        this.ensureConnected();

        const server = this.serverManager.getServer(serverName);
        const request = createListResourcesRequest();
        const response = await server.sendRequest(request);

        return response.resources || [];
    }

    /**
     * List available resource templates for a server
     * @param {string} serverName - The name of the server
     * @returns {Promise<Array>} A promise that resolves with the list of available resource templates
     * @throws {Error} If the server is not found or the request fails
     */
    async listResourceTemplates(serverName) {
        this.ensureConnected();

        const server = this.serverManager.getServer(serverName);
        const request = createListResourceTemplatesRequest();
        const response = await server.sendRequest(request);

        return response.resourceTemplates || [];
    }

    /**
     * Get a resource from a server
     * @param {string} serverName - The name of the server
     * @param {string} uri - The URI of the resource to get
     * @returns {Promise<object>} A promise that resolves with the resource
     * @throws {Error} If the server is not found or the request fails
     */
    async getResource(serverName, uri) {
        this.ensureConnected();

        const server = this.serverManager.getServer(serverName);
        const request = createReadResourceRequest(uri);
        const response = await server.sendRequest(request);

        return response;
    }

    /**
     * Ensure the client is connected
     * @private
     * @throws {Error} If the client is not connected
     */
    ensureConnected() {
        if (!this.connected) {
            throw new Error('MCP client is not connected');
        }
    }
}
