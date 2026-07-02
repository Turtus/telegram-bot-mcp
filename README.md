# Telegram Bot MCP Server

An MCP server to interact with the Telegram Bot API.

Based on  https://github.com/mattleads/telegramBotMcp.git

## Install in Claude Desktop

This server ships as a one-click **`.mcpb` bundle** — no Node, git, or command line required.

1. Download `telegram-bot-mcp.mcpb` from this repo.
2. Open **Claude Desktop → Settings → Extensions** and drag the file in (or just double-click it).
3. When prompted, paste your bot token from [@BotFather](https://t.me/botfather) and click **Install**.

Claude Desktop bundles its own Node runtime and stores the token securely, so nothing else is needed.

## Install in Claude Code (plugin)

For Claude Code, this repo doubles as a plugin marketplace that wires up the MCP server and ships the `telegram-notifications` skill:

```bash
/plugin marketplace add https://github.com/Turtus/telegram-bot-mcp.git
/plugin install telegram-bot@turtus
```

The plugin's server runs via `npx @turtus/telegram-bot-mcp`, so the package must be published to npm first (`npm publish` — the `prepublishOnly` hook builds it). When you enable the plugin, Claude Code prompts for your bot token from [@BotFather](https://t.me/botfather) and stores it in your OS keychain (`userConfig` in `.claude-plugin/plugin.json`); it's injected into the server as `TELEGRAM_BOT_TOKEN`. No environment variable or `.env` needed.

## Tools

- `telegram_getMe`: Get bot info
- `telegram_sendMessage`: Send text messages
- `telegram_sendPhoto`: Send photos
- `telegram_sendDocument`: Send documents
- `telegram_getChat`: Get up-to-date info about a chat (id, title, username, etc.)
- `telegram_getUpdates`: Get the last 100 updates (messages/events) the bot received. Only sees the last ~24h and requires no webhook set; cannot fetch older chat history.
