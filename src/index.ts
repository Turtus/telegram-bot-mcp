#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js'
import express from 'express'
import { TOOLS, executeTool } from './tools.js'

const server = new McpServer({
    name: 'telegram-bot-mcp',
    version: '1.0.0'
})

// Register all tools from the registry using the modern registerTool method
for (const tool of TOOLS) {
    server.registerTool(
        tool.name,
        {
            description: tool.description,
            inputSchema: tool.schema.shape
        },
        async (args: any) => {
            return await executeTool(tool.name, args)
        }
    )
}

async function main() {
    if (process.env.PORT) {
        const app = express()
        // Using StreamableHTTPServerTransport which is the modern replacement for SSEServerTransport
        const transport = new StreamableHTTPServerTransport()

        // In Streamable HTTP, we typically use a single endpoint for both GET (SSE) and POST (Messages)
        app.all('/mcp', async (req, res) => {
            await transport.handleRequest(req, res)
        })

        // Backward compatibility for /sse and /message endpoints if needed
        app.all('/sse', async (req, res) => {
            await transport.handleRequest(req, res)
        })
        app.all('/message', async (req, res) => {
            await transport.handleRequest(req, res)
        })

        // Connect the server to the transport
        await server.connect(transport)

        const port = parseInt(process.env.PORT, 10)
        app.listen(port, () => {
            console.log(`Telegram Bot MCP Server running on Streamable HTTP at http://localhost:${port}/mcp`)
        })
    } else {
        const transport = new StdioServerTransport()
        await server.connect(transport)
        console.error('Telegram Bot MCP Server running on stdio')
    }
}

main().catch((error) => {
    console.error('Fatal error in main():', error)
    process.exit(1)
})
