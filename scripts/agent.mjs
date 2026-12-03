import { spawnSync } from 'node:child_process';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { mkdirSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs';

const agent = process.argv[2];
if (!['claude', 'codex'].includes(agent)) throw new Error('Expected claude or codex');
const state = join(homedir(), '.local', 'state', 'la-nuit-de-linfo', agent);
mkdirSync(state, { recursive: true, mode: 0o700 });
const env = { ...process.env };
let command;

if (agent === 'claude') {
  env.CLAUDE_CONFIG_DIR = state;
  env.ENABLE_CLAUDEAI_MCP_SERVERS = 'false';
  command = 'claude --setting-sources project --strict-mcp-config --mcp-config .mcp.json';
} else {
  env.CODEX_HOME = state;
  // Codex also discovers personal skills outside CODEX_HOME, including linked collections.
  const seen = new Set();
  const rules = [];
  function visit(dir) {
    const real = realpathSync(dir);
    if (seen.has(real)) return;
    seen.add(real);
    const entries = readdirSync(dir, { withFileTypes: true });
    if (entries.some(entry => entry.name === 'SKILL.md')) {
      for (const path of new Set([join(dir, 'SKILL.md'), realpathSync(join(dir, 'SKILL.md'))])) {
        rules.push(`[[skills.config]]\npath = ${JSON.stringify(path)}\nenabled = false\n`);
      }
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const child = join(dir, entry.name);
      if (entry.isDirectory() || (entry.isSymbolicLink() && statSync(child, { throwIfNoEntry: false })?.isDirectory())) visit(child);
    }
  }
  const personal = join(homedir(), '.agents', 'skills');
  if (statSync(personal, { throwIfNoEntry: false })?.isDirectory()) visit(personal);
  writeFileSync(join(state, 'team.config.toml'), rules.join('\n'));
  command = 'codex --no-daemon --profile team --disable apps --disable plugins';
}

// npm puts the local CLI shims on PATH, including .cmd shims on Windows.
const run = spawnSync(command, { shell: true, stdio: 'inherit', env });
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
