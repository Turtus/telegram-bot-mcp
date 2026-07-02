---
name: telegram-notifications
description: Use this skill to send notifications to Telegram channels or groups using the telegram-bot MCP server. It handles chat ID resolution, loading incoming messages, and provides guidance on sending text and media notifications.
---

# Telegram Notifications Skill

This skill allows you to use the Telegram Bot MCP server to send automated or manual notifications to Telegram chats.

## Core Tools

- `telegram_getMe`: Verify bot connection and identity.
- `telegram_getChat`: Resolve a channel/group username (e.g., `@MyChannel`) to a numeric `chat_id`.
- `telegram_getUpdates`: Load recent incoming updates (messages and other events) delivered to the bot. Defaults to the last 100 updates; Telegram only buffers updates for ~24 hours, and it only works when no webhook is set.
- `telegram_sendMessage`: Send text messages with optional MarkdownV2 or HTML formatting.
- `telegram_sendPhoto`: Send image notifications with captions.
- `telegram_sendDocument`: Send files (PDFs, logs, etc.) as notifications.

## Workflow: Sending a Notification

### 1. Identify the Target Chat
If you have a username (e.g., `@MyChannel`), use `telegram_getChat` to get the numeric `chat_id`.
**Tip:** Store frequently used IDs in memory or project context.
- **Example Chat ID:** `-12345678` (Channel or group name)

### 2. Choose the Notification Type
- **Status Updates:** Use `telegram_sendMessage`.
- **Visual Reports:** Use `telegram_sendPhoto`.
- **Log/File Sharing:** Use `telegram_sendDocument`.

### 3. Format the Message
Use `parse_mode: "MarkdownV2"` or `parse_mode: "HTML"` for rich text formatting (bold, italic, links).
Ensure you escape special characters if using `MarkdownV2`.

## Examples

### Resolving a Chat ID
```typescript
// Call telegram_getChat with @username
const chatInfo = await telegram_getChat({ chat_id: "@MyChannel" });
const numericId = chatInfo.result.id;
```

### Sending a Success Alert
```typescript
await telegram_sendMessage({
  chat_id: "-12345678",
  text: "✅ *Build Successful*\nVersion: 1.0.5\nEnvironment: Production",
  parse_mode: "MarkdownV2"
});
```

### Sending a Screenshot
```typescript
await telegram_sendPhoto({
  chat_id: "-12345678",
  photo: "https://example.com/reports/screenshot.png",
  caption: "Build report visualization"
});
```
