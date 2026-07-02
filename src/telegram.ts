import axios from 'axios'

const TOKEN = process.env.TELEGRAM_BOT_TOKEN
if (!TOKEN) {
    throw new Error('TELEGRAM_BOT_TOKEN environment variable is required')
}

const BASE_URL = `https://api.telegram.org/bot${TOKEN}`

export async function callTelegram(method: string, data?: any) {
    try {
        const response = await axios({
            method: data ? 'post' : 'get',
            url: `${BASE_URL}/${method}`,
            data
        })
        return response.data
    } catch (error: any) {
        if (error.response) {
            return {
                ok: false,
                error_code: error.response.status,
                description: error.response.data.description
            }
        }
        throw error
    }
}
