import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const sources = {
  'obra/superpowers': ['systematic-debugging', 'verification-before-completion', 'using-git-worktrees', 'requesting-code-review'],
  'anthropics/skills': ['frontend-design'],
  'vercel-labs/agent-skills': ['web-design-guidelines'],
};
const lock = 'skills-lock.json';
const installed = existsSync(lock) ? JSON.parse(readFileSync(lock, 'utf8')).skills : {};
function run(command) {
  const result = spawnSync(command, { shell: true, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
for (const [source, names] of Object.entries(sources)) {
  const missing = names.filter(name => !installed[name]);
  if (missing.length) {
    run(`skills add ${source} --skill ${missing.join(' ')} -a claude-code codex --copy -y`);
  }
}
run('skills install --frozen-lockfile -a claude-code codex');
