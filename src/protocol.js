/**
 * MCP protocol implementation
 */

import { v4 as uuidv4 } from 'uuid';

/**
 * MCP protocol version
 */
export const PROTOCOL_VERSION = '0.1';

/**
 * MCP request types
 */
export const RequestType = {
    LIST_TOOLS: 'list_tools',
    CALL_TOOL: 'call_tool',
    LIST_RESOURCES: 'list_resources',
    LIST_RESOURCE_TEMPLATES: 'list_resource_templates',
    READ_RESOURCE: 'read_resource'
};

/**
 * Creates a base MCP request object
 * @param {string} method - The request method
 * @param {object} params - The request parameters
 * @returns {object} The MCP request object
 */
function createBaseRequest(method, params = {}) {
    return {
        jsonrpc: '2.0',
        id: uuidv4(),
        method,
        params
    };
}

/**
 * Creates a request to list available tools
 * @returns {object} The list tools request
 */
export function createListToolsRequest() {
    return createBaseRequest(RequestType.LIST_TOOLS);
}

/**
 * Creates a request to call a tool
 * @param {string} name - The name of the tool to call
 * @param {object} args - The arguments to pass to the tool
 * @returns {object} The call tool request
 */
export function createCallToolRequest(name, args = {}) {
    return createBaseRequest(RequestType.CALL_TOOL, {
        name,
        arguments: args
    });
}

/**
 * Creates a request to list available resources
 * @returns {object} The list resources request
 */
export function createListResourcesRequest() {
    return createBaseRequest(RequestType.LIST_RESOURCES);
}

/**
 * Creates a request to list available resource templates
 * @returns {object} The list resource templates request
 */
export function createListResourceTemplatesRequest() {
    return createBaseRequest(RequestType.LIST_RESOURCE_TEMPLATES);
}

/**
 * Creates a request to read a resource
 * @param {string} uri - The URI of the resource to read
 * @returns {object} The read resource request
 */
export function createReadResourceRequest(uri) {
    return createBaseRequest(RequestType.READ_RESOURCE, { uri });
}

/**
 * Parses an MCP response
 * @param {string} responseData - The raw response data
 * @returns {object} The parsed response
 * @throws {Error} If the response is invalid or contains an error
 */
export function parseResponse(responseData) {
    try {
        const response = JSON.parse(responseData);

        if (response.error) {
            throw new Error(`MCP server error: ${response.error.message} (code: ${response.error.code})`);
        }

        return response.result;
    } catch (error) {
        if (error instanceof SyntaxError) {
            throw new Error(`Invalid JSON in MCP response: ${error.message}`);
        }
        throw error;
    }
}
