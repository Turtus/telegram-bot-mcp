import { callTelegram } from './telegram.js'
import { z } from 'zod'

// --- Types ---

export interface Tool {
    name: string
    description: string
    schema: z.ZodObject<any>
    method: string
}

// --- Common Schemas ---

const chatIdSchema = z
    .union([z.number(), z.string()])
    .describe('Unique identifier for the target chat or username of the target channel')

const commonMessagingProps = {
    chat_id: chatIdSchema,
    parse_mode: z.string().optional().describe('Mode for parsing entities in the message'),
    disable_notification: z.boolean().optional().describe('Sends the message silently'),
    protect_content: z.boolean().optional().describe('Protects the contents of the sent message'),
    reply_to_message_id: z.number().optional().describe('If the message is a reply, ID of the original message')
}

// --- Registry ---

export const TOOLS: Tool[] = [
    {
        name: 'telegram_getMe',
        description:
            "Calls the Telegram getMe method. A simple method for testing your bot's authentication token. Returns basic information about the bot in form of a User object.",
        schema: z.object({}),
        method: 'getMe'
    },
    {
        name: 'telegram_sendMessage',
        description: 'Use this sendMessage method to send text messages. On success, the sent Message is returned.',
        schema: z.object({
            ...commonMessagingProps,
            text: z.string().describe('Text of the message to be sent, 1-4096 characters after entities parsing')
        }),
        method: 'sendMessage'
    },
    {
        name: 'telegram_sendPhoto',
        description: 'Use this sendPhoto method to send photos. On success, the sent Message is returned.',
        schema: z.object({
            ...commonMessagingProps,
            photo: z
                .string()
                .describe(
                    'Photo to send. Pass a file_id as String to send a photo that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a photo from the Internet'
                ),
            caption: z.string().optional().describe('Photo caption, 0-1024 characters after entities parsing')
        }),
        method: 'sendPhoto'
    },
    {
        name: 'telegram_sendDocument',
        description: 'Use this sendDocument method to send general files. On success, the sent Message is returned.',
        schema: z.object({
            ...commonMessagingProps,
            document: z
                .string()
                .describe(
                    'File to send. Pass a file_id as String to send a file that exists on the Telegram servers (recommended), pass an HTTP URL as a String for Telegram to get a file from the Internet'
                ),
            caption: z
                .string()
                .optional()
                .describe(
                    'Document caption (may also be used when resending documents by file_id), 0-1024 characters after entities parsing'
                )
        }),
        method: 'sendDocument'
    },
    {
        name: 'telegram_getChat',
        description:
            'Use this getChat method to get up to date information about the chat (id, title, username, etc.).',
        schema: z.object({
            chat_id: chatIdSchema
        }),
        method: 'getChat'
    },
    {
        name: 'telegram_getUpdates',
        description:
            'Use this getUpdates method to fetch recent incoming updates (messages and other events) delivered to the bot. Defaults to the last 100 updates currently in the queue. Note: Telegram only buffers updates for ~24 hours, so this cannot retrieve older chat history, and it only works when no webhook is set.',
        schema: z.object({
            offset: z
                .number()
                .int()
                .optional()
                .default(-100)
                .describe(
                    'Identifier of the first update to return. Negative values count back from the end of the queue, so -100 returns the last 100 updates without consuming them.'
                ),
            limit: z
                .number()
                .int()
                .min(1)
                .max(100)
                .optional()
                .default(100)
                .describe('Maximum number of updates to return, 1-100')
        }),
        method: 'getUpdates'
    }
]

// --- Generic Handler ---

export async function executeTool(toolName: string, args: any, caller: typeof callTelegram = callTelegram) {
    const tool = TOOLS.find((t) => t.name === toolName)
    if (!tool) {
        throw new Error(`Tool not found: ${toolName}`)
    }

    const parsedArgs = tool.schema.parse(args)
    const result = await caller(tool.method, parsedArgs)
    return {
        content: [
            {
                type: 'text' as const,
                text: JSON.stringify(result, null, 2)
            }
        ]
    }
}

// --- Backward Compatibility Shim (for index.ts and tests) ---

export function getMcpToolDefinition(tool: Tool) {
    // Mocking the structure for compatibility while we transition
    return {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.schema
    }
}

export const telegramGetMeTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_getMe')!)
export const telegramSendMessageTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_sendMessage')!)
export const telegramSendPhotoTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_sendPhoto')!)
export const telegramSendDocumentTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_sendDocument')!)
export const telegramGetChatTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_getChat')!)
export const telegramGetUpdatesTool = getMcpToolDefinition(TOOLS.find((t) => t.name === 'telegram_getUpdates')!)

export async function handleTelegramGetMe(caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_getMe', {}, caller)
}

export async function handleTelegramSendMessage(args: any, caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_sendMessage', args, caller)
}

export async function handleTelegramSendPhoto(args: any, caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_sendPhoto', args, caller)
}

export async function handleTelegramSendDocument(args: any, caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_sendDocument', args, caller)
}

export async function handleTelegramGetChat(args: any, caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_getChat', args, caller)
}

export async function handleTelegramGetUpdates(args: any = {}, caller: typeof callTelegram = callTelegram) {
    return executeTool('telegram_getUpdates', args, caller)
}
