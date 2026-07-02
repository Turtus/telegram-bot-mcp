// Build the `.mcpb` bundle: compile TypeScript, install production dependencies
// from yarn.lock, and pack everything (minus .mcpbignore entries) into
// telegram-bot-mcp.mcpb — the one-click bundle documented in the README.
//
// Production deps are installed into a throwaway staging copy so the packed
// bundle stays lean without pruning the developer's own node_modules.

import { execSync } from 'node:child_process'
import { cpSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative, sep } from 'node:path'

const root = process.cwd()
const releasesDir = join(root, 'releases')
const out = join(releasesDir, 'telegram-bot-mcp.mcpb')
const sh = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' })

// 1. Compile TypeScript → build/
sh('node node_modules/typescript/bin/tsc')

// 2. Stage a clean copy (no node_modules / .git) and install prod deps only.
const stage = mkdtempSync(join(tmpdir(), 'tgbot-mcpb-'))
try {
    cpSync(root, stage, {
        recursive: true,
        filter: (src) => {
            const rel = relative(root, src)
            return (
                rel === '' ||
                !(
                    rel === 'node_modules' ||
                    rel.startsWith('node_modules' + sep) ||
                    rel === '.git' ||
                    rel.startsWith('.git' + sep) ||
                    rel === 'releases' ||
                    rel.startsWith('releases' + sep)
                )
            )
        }
    })
    sh('yarn install --production --frozen-lockfile', stage)
    mkdirSync(releasesDir, { recursive: true })
    sh(`npx -y @anthropic-ai/mcpb pack "${stage}" "${out}"`)
    console.log(`\nBundle written to ${out}`)
} finally {
    rmSync(stage, { recursive: true, force: true })
}
