/**
 * Server connection manager for MCP servers
 */

import { spawn } from 'child_process';
import { parseResponse } from './protocol.js';

/**
 * Class representing an MCP server connection
 */
export class ServerConnection {
    /**
     * Create a server connection
     * @param {string} name - The name of the server
     * @param {object} config - The server configuration
     */
    constructor(name, config) {
        this.name = name;
        this.config = config;
        this.process = null;
        this.connected = false;
        this.pendingRequests = new Map();
        this.dataBuffer = '';
    }

    /**
     * Connect to the server
     * @returns {Promise<void>} A promise that resolves when the connection is established
     * @throws {Error} If the connection fails
     */
    connect() {
        return new Promise((resolve, reject) => {
            try {
                // Spawn the server process
                this.process = spawn(this.config.command, this.config.args, {
                    env: { ...process.env, ...this.config.env },
                    stdio: ['pipe', 'pipe', 'pipe']
                });

                // Handle process events
                this.process.on('error', (error) => {
                    console.error(`Error in MCP server '${this.name}':`, error);
                    this.connected = false;
                    reject(error);
                });

                this.process.on('exit', (code, signal) => {
                    console.log(`MCP server '${this.name}' exited with code ${code} and signal ${signal}`);
                    this.connected = false;

                    // Reject all pending requests
                    for (const [id, { reject }] of this.pendingRequests) {
                        reject(new Error(`MCP server '${this.name}' exited unexpectedly`));
                    }
                    this.pendingRequests.clear();
                });

                // Handle stdout data
                this.process.stdout.on('data', (data) => {
                    this.handleResponseData(data.toString());
                });

                // Handle stderr data (for debugging)
                this.process.stderr.on('data', (data) => {
                    console.error(`MCP server '${this.name}' stderr:`, data.toString());
                });

                // Set connected flag
                this.connected = true;
                resolve();
            } catch (error) {
                reject(error);
            }
        });
    }

    /**
     * Disconnect from the server
     * @returns {Promise<void>} A promise that resolves when the connection is closed
     */
    disconnect() {
        return new Promise((resolve) => {
            if (!this.process) {
                resolve();
                return;
            }

            // Kill the process
            this.process.kill();
            this.process = null;
            this.connected = false;

            // Reject all pending requests
            for (const [id, { reject }] of this.pendingRequests) {
                reject(new Error(`MCP server '${this.name}' disconnected`));
            }
            this.pendingRequests.clear();

            resolve();
        });
    }

    /**
     * Send a request to the server
     * @param {object} request - The request to send
     * @returns {Promise<object>} A promise that resolves with the response
     * @throws {Error} If the request fails
     */
    sendRequest(request) {
        return new Promise((resolve, reject) => {
            if (!this.connected || !this.process) {
                reject(new Error(`MCP server '${this.name}' is not connected`));
                return;
            }

            // Store the request in the pending requests map
            this.pendingRequests.set(request.id, { resolve, reject });

            // Send the request
            const requestString = JSON.stringify(request) + '\n';
            this.process.stdin.write(requestString, (error) => {
                if (error) {
                    this.pendingRequests.delete(request.id);
                    reject(error);
                }
            });
        });
    }

    /**
     * Handle response data from the server
     * @param {string} data - The response data
     * @private
     */
    handleResponseData(data) {
        // Append data to buffer
        this.dataBuffer += data;

        // Process complete responses
        let newlineIndex;
        while ((newlineIndex = this.dataBuffer.indexOf('\n')) !== -1) {
            const responseString = this.dataBuffer.substring(0, newlineIndex);
            this.dataBuffer = this.dataBuffer.substring(newlineIndex + 1);

            try {
                // Parse the response
                const response = JSON.parse(responseString);

                // Find the corresponding request
                const pendingRequest = this.pendingRequests.get(response.id);
                if (pendingRequest) {
                    this.pendingRequests.delete(response.id);

                    if (response.error) {
                        pendingRequest.reject(new Error(`MCP server error: ${response.error.message} (code: ${response.error.code})`));
                    } else {
                        pendingRequest.resolve(response.result);
                    }
                }
            } catch (error) {
                console.error(`Error parsing MCP response from '${this.name}':`, error);
            }
        }
    }
}

/**
 * Class for managing multiple MCP server connections
 */
export class ServerManager {
    /**
     * Create a server manager
     * @param {object} config - The MCP configuration
     */
    constructor(config) {
        this.config = config;
        this.servers = new Map();
    }

    /**
     * Connect to all configured servers
     * @returns {Promise<void>} A promise that resolves when all connections are established
     * @throws {Error} If any connection fails
     */
    async connectAll() {
        const connectionPromises = [];

        for (const [serverName, serverConfig] of Object.entries(this.config.mcpServers)) {
            const server = new ServerConnection(serverName, serverConfig);
            this.servers.set(serverName, server);
            connectionPromises.push(server.connect());
        }

        await Promise.all(connectionPromises);
    }

    /**
     * Disconnect from all servers
     * @returns {Promise<void>} A promise that resolves when all connections are closed
     */
    async disconnectAll() {
        const disconnectionPromises = [];

        for (const server of this.servers.values()) {
            disconnectionPromises.push(server.disconnect());
        }

        await Promise.all(disconnectionPromises);
        this.servers.clear();
    }

    /**
     * Get a server connection by name
     * @param {string} serverName - The name of the server
     * @returns {ServerConnection} The server connection
     * @throws {Error} If the server is not found
     */
    getServer(serverName) {
        const server = this.servers.get(serverName);
        if (!server) {
            throw new Error(`MCP server '${serverName}' not found`);
        }
        return server;
    }
}
