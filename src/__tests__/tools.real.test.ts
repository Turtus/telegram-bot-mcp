import { handleTelegramGetMe, handleTelegramGetUpdates } from '../tools.js'

// Live integration test: calls the real Telegram Bot API using the
// TELEGRAM_BOT_TOKEN from .env (loaded by jest.setup.cjs). Unlike tools.unit.test.ts,
// this does NOT mock the caller — it verifies getMe and getUpdates work against the
// real API end-to-end.
describe('tools (live API)', () => {
    it('telegram_getMe: returns bot info', async () => {
        const response = await handleTelegramGetMe()
        const payload = JSON.parse(response.content[0].text)

        expect(payload.ok).toBe(true)
        expect(payload.result.is_bot).toBe(true)
        expect(typeof payload.result.username).toBe('string')
    }, 15000)

    it('telegram_getMe: privacy mode is off so the bot can read all group messages', async () => {
        const response = await handleTelegramGetMe()
        const payload = JSON.parse(response.content[0].text)

        // can_read_all_group_messages === true means privacy mode is disabled, which is
        // required for the bot to receive non-command group messages via getUpdates.
        expect(payload.result.can_read_all_group_messages).toBe(true)
    }, 15000)

    it('telegram_getUpdates: loads recent updates', async () => {
        const response = await handleTelegramGetUpdates({})
        const payload = JSON.parse(response.content[0].text)

        expect(payload.ok).toBe(true)
        expect(Array.isArray(payload.result)).toBe(true)

        // Every real update carries a numeric update_id.
        for (const update of payload.result) {
            expect(typeof update.update_id).toBe('number')
        }

        const messages = payload.result
            .map((u: any) => u.message ?? u.channel_post ?? u.edited_message)
            .filter(Boolean)
            .map((m: any) => ({
                chat: m.chat?.title ?? m.chat?.username ?? m.chat?.id,
                from: m.from?.username ?? m.from?.first_name,
                text: m.text ?? m.caption ?? '<non-text>'
            }))

        const fromTurtusInToSport = messages.filter((m: any) => m.chat === 'toSport' && m.from === 'Turtus')
        if (fromTurtusInToSport.length < 1) {
            throw new Error(
                'No messages from "Turtus" in the "toSport" chat were found in the last ~24h. ' +
                    'Send a message to @ksuPrivateBot4ClaudeBot (or in the toSport group), then re-run this test.'
            )
        }
    }, 15000)
})
