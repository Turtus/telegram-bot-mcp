// The token guard in telegram.ts runs at import time. These tests re-import the
// module with a fresh registry (jest.resetModules) after toggling the env var, so
// each case sees the guard evaluated from scratch.
describe('token guard', () => {
    const original = process.env.TELEGRAM_BOT_TOKEN

    afterEach(() => {
        process.env.TELEGRAM_BOT_TOKEN = original
        jest.resetModules()
    })

    it('throws an actionable error when TELEGRAM_BOT_TOKEN is unset', () => {
        delete process.env.TELEGRAM_BOT_TOKEN
        jest.resetModules()

        expect(() => require('../telegram')).toThrow(/TELEGRAM_BOT_TOKEN/)
        // The message must be actionable — tell the user where to get the token.
        expect(() => require('../telegram')).toThrow(/@BotFather/)
    })

    it('imports cleanly when TELEGRAM_BOT_TOKEN is set', () => {
        process.env.TELEGRAM_BOT_TOKEN = 'test-token'
        jest.resetModules()

        expect(() => require('../telegram')).not.toThrow()
    })
})
