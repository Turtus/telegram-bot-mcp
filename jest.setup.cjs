// Loads TELEGRAM_BOT_TOKEN (and any other vars) from .env before telegram.ts's
// import-time token guard runs. Unit tests mock the API caller; no live requests.
require('dotenv').config({quiet: true});
