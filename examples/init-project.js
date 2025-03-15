/**
 * Script to initialize a new MCP client project
 * 
 * Usage:
 *   node examples/init-project.js <project-directory>
 * 
 * Example:
 *   node examples/init-project.js my-mcp-project
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');

// Get the project directory from command line arguments
const projectDir = process.argv[2];

if (!projectDir) {
    console.error('Error: Project directory is required');
    console.error('Usage: node examples/init-project.js <project-directory>');
    console.error('Example: node examples/init-project.js my-mcp-project');
    process.exit(1);
}

// Files to copy from the current project
const filesToCopy = [
    { src: 'src/index.js', dest: 'src/index.js' },
    { src: 'src/client.js', dest: 'src/client.js' },
    { src: 'src/config.js', dest: 'src/config.js' },
    { src: 'src/protocol.js', dest: 'src/protocol.js' },
    { src: 'src/server-manager.js', dest: 'src/server-manager.js' },
    { src: 'examples/mcp-config.json', dest: 'config/mcp-config.json' },
    { src: '.gitignore', dest: '.gitignore' }
];

// Main function to initialize a new project
async function main() {
    try {
        // Create the project directory
        const fullProjectDir = path.resolve(projectDir);
        console.log(`Creating project directory: ${fullProjectDir}`);
        await fs.mkdir(fullProjectDir, { recursive: true });

        // Create subdirectories
        console.log('Creating subdirectories...');
        await fs.mkdir(path.join(fullProjectDir, 'src'), { recursive: true });
        await fs.mkdir(path.join(fullProjectDir, 'config'), { recursive: true });
        await fs.mkdir(path.join(fullProjectDir, 'examples'), { recursive: true });

        // Copy files
        console.log('Copying files...');
        for (const file of filesToCopy) {
            const srcPath = path.join(rootDir, file.src);
            const destPath = path.join(fullProjectDir, file.dest);

            console.log(`  ${file.src} -> ${file.dest}`);
            await fs.copyFile(srcPath, destPath);
        }

        // Create package.json
        console.log('Creating package.json...');
        const packageJson = {
            name: path.basename(fullProjectDir),
            version: '0.1.0',
            description: 'MCP client project',
            main: 'src/index.js',
            type: 'module',
            packageManager: 'pnpm@9.1.0',
            scripts: {
                start: 'node src/index.js'
            },
            dependencies: {
                uuid: '^9.0.0'
            }
        };

        await fs.writeFile(
            path.join(fullProjectDir, 'package.json'),
            JSON.stringify(packageJson, null, 4)
        );

        // Create README.md
        console.log('Creating README.md...');
        const readmeContent = `# ${path.basename(fullProjectDir)}

An MCP client project based on simple-mcp-client.

## Installation

\`\`\`bash
pnpm install
\`\`\`

## Configuration

Edit the \`config/mcp-config.json\` file to configure your MCP servers.

## Usage

\`\`\`javascript
import { McpClient } from './src/index.js';
import { loadConfigFromFile } from './src/config.js';

// Load configuration from a file
const config = await loadConfigFromFile('./config/mcp-config.json');

// Create a client instance
const client = new McpClient(config);

// Connect to servers
await client.connect();

// Use the client...

// Disconnect
await client.disconnect();
\`\`\`
`;

        await fs.writeFile(
            path.join(fullProjectDir, 'README.md'),
            readmeContent
        );

        // Create a simple example
        console.log('Creating example...');
        const exampleContent = `/**
 * Example usage of the MCP client
 */

import { McpClient } from '../src/index.js';
import { loadConfigFromFile } from '../src/config.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to the configuration file
const configPath = path.join(__dirname, '..', 'config', 'mcp-config.json');

// Main function
async function main() {
    try {
        console.log(\`Loading configuration from \${configPath}...\`);
        const config = await loadConfigFromFile(configPath);
        console.log('Configuration loaded successfully!');
        
        // Create a client instance
        const client = new McpClient(config);
        
        // Connect to servers
        console.log('\\nConnecting to MCP servers...');
        await client.connect();
        console.log('Connected successfully!');
        
        // List available servers
        console.log('\\nAvailable servers:');
        for (const serverName of Object.keys(config.mcpServers)) {
            console.log(\`- \${serverName}\`);
            
            // List available tools
            try {
                const tools = await client.listTools(serverName);
                console.log(\`  Tools: \${tools.length}\`);
            } catch (error) {
                console.error(\`  Error listing tools: \${error.message}\`);
            }
        }
        
        // Disconnect
        console.log('\\nDisconnecting from MCP servers...');
        await client.disconnect();
        console.log('Disconnected successfully!');
    } catch (error) {
        console.error('Error:', error.message);
    }
}

// Run the example
main().catch(console.error);
`;

        await fs.writeFile(
            path.join(fullProjectDir, 'examples', 'example.js'),
            exampleContent
        );

        console.log('\nProject initialized successfully!');
        console.log(`\nNext steps:
1. cd ${projectDir}
2. pnpm install
3. Edit config/mcp-config.json to configure your MCP servers
4. Run the example: node examples/example.js`);
    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

// Run the initialization
main().catch(console.error);
