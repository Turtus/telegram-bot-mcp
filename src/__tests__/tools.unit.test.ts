import { jest } from '@jest/globals'
import {
    handleTelegramGetMe,
    telegramGetMeTool,
    telegramSendMessageTool,
    handleTelegramSendMessage,
    telegramSendPhotoTool,
    handleTelegramSendPhoto,
    telegramSendDocumentTool,
    handleTelegramSendDocument,
    telegramGetChatTool,
    handleTelegramGetChat,
    telegramGetUpdatesTool,
    handleTelegramGetUpdates
} from '../tools.js'

describe('tools (mocked)', () => {
    it('telegram_getMe: definition', () => {
        expect(telegramGetMeTool.name).toBe('telegram_getMe')
        expect(telegramGetMeTool.description).toContain('getMe')
    })

    it('telegram_getMe: formats result', async () => {
        const mockResult = { id: 12345, is_bot: true, first_name: 'TestBot', username: 'test_bot' }
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramGetMe(mockCaller)

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('getMe', {})
        expect(response.content.length).toBe(1)
        expect(response.content[0].type).toBe('text')
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_sendMessage: definition', () => {
        expect(telegramSendMessageTool.name).toBe('telegram_sendMessage')
        expect(telegramSendMessageTool.description).toContain('sendMessage')
    })

    it('telegram_sendMessage: sends correct payload', async () => {
        const mockResult = { message_id: 1, text: 'Hello' }
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramSendMessage({ chat_id: 123, text: 'Hello' }, mockCaller)

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('sendMessage', { chat_id: 123, text: 'Hello' })
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_sendMessage: validates input', async () => {
        const mockCaller = jest.fn(async () => ({}))

        await expect(handleTelegramSendMessage({ text: 'Missing chat_id' }, mockCaller)).rejects.toThrow(/chat_id/)
        await expect(handleTelegramSendMessage({ chat_id: 123 }, mockCaller)).rejects.toThrow(/text/)
    })

    it('telegram_sendPhoto: definition', () => {
        expect(telegramSendPhotoTool.name).toBe('telegram_sendPhoto')
        expect(telegramSendPhotoTool.description).toContain('sendPhoto')
    })

    it('telegram_sendPhoto: sends correct payload', async () => {
        const mockResult = { message_id: 2, photo: [{ file_id: 'photo_id' }] }
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramSendPhoto(
            { chat_id: 123, photo: 'http://example.com/photo.jpg', caption: 'Nice photo' },
            mockCaller
        )

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('sendPhoto', {
            chat_id: 123,
            photo: 'http://example.com/photo.jpg',
            caption: 'Nice photo'
        })
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_sendPhoto: validates input', async () => {
        const mockCaller = jest.fn(async () => ({}))

        await expect(handleTelegramSendPhoto({ photo: 'http://example.com/photo.jpg' }, mockCaller)).rejects.toThrow(
            /chat_id/
        )
        await expect(handleTelegramSendPhoto({ chat_id: 123 }, mockCaller)).rejects.toThrow(/photo/)
    })

    it('telegram_sendDocument: definition', () => {
        expect(telegramSendDocumentTool.name).toBe('telegram_sendDocument')
        expect(telegramSendDocumentTool.description).toContain('sendDocument')
    })

    it('telegram_sendDocument: sends correct payload', async () => {
        const mockResult = { message_id: 3, document: { file_id: 'doc_id' } }
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramSendDocument(
            { chat_id: 123, document: 'http://example.com/doc.pdf', caption: 'Important document' },
            mockCaller
        )

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('sendDocument', {
            chat_id: 123,
            document: 'http://example.com/doc.pdf',
            caption: 'Important document'
        })
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_sendDocument: validates input', async () => {
        const mockCaller = jest.fn(async () => ({}))

        await expect(handleTelegramSendDocument({ document: 'http://example.com/doc.pdf' }, mockCaller)).rejects.toThrow(
            /chat_id/
        )
        await expect(handleTelegramSendDocument({ chat_id: 123 }, mockCaller)).rejects.toThrow(/document/)
    })

    it('telegram_getChat: definition', () => {
        expect(telegramGetChatTool.name).toBe('telegram_getChat')
        expect(telegramGetChatTool.description).toContain('getChat')
    })

    it('telegram_getChat: sends correct payload', async () => {
        const mockResult = { id: 123, title: 'Test Chat' }
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramGetChat({ chat_id: '@test_channel' }, mockCaller)

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('getChat', { chat_id: '@test_channel' })
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_getChat: validates input', async () => {
        const mockCaller = jest.fn(async () => ({}))

        await expect(handleTelegramGetChat({}, mockCaller)).rejects.toThrow(/chat_id/)
    })

    it('telegram_getUpdates: definition', () => {
        expect(telegramGetUpdatesTool.name).toBe('telegram_getUpdates')
        expect(telegramGetUpdatesTool.description).toContain('getUpdates')
    })

    it('telegram_getUpdates: defaults to last 100 updates', async () => {
        const mockResult = [{ update_id: 1 }, { update_id: 2 }]
        const mockCaller = jest.fn(async () => mockResult)

        const response = await handleTelegramGetUpdates({}, mockCaller)

        expect(mockCaller).toHaveBeenCalledTimes(1)
        expect(mockCaller).toHaveBeenCalledWith('getUpdates', { offset: -100, limit: 100 })
        expect(response.content[0].text).toBe(JSON.stringify(mockResult, null, 2))
    })

    it('telegram_getUpdates: validates limit range', async () => {
        const mockCaller = jest.fn(async () => ({}))

        await expect(handleTelegramGetUpdates({ limit: 0 }, mockCaller)).rejects.toThrow(/limit/)
        await expect(handleTelegramGetUpdates({ limit: 200 }, mockCaller)).rejects.toThrow(/limit/)
    })
})
