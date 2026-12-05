#!/usr/bin/env node
// R7: checkpoint = secret scan, applicable checks, commit, push, verify remote SHA.
// Then rewrites HANDOFF.md and records the checkpoint in PROGRESS.md (R9).
import { exists, heading, npmCmd, pass, fail, readText, run, today, writeText } from './lib/run.mjs';

const argv = process.argv.slice(2);
function option(name, fallback = '') {
  const index = argv.indexOf(`--${name}`);
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--')
    ? argv[index + 1]
    : fallback;
}
const flag = (name) => argv.includes(`--${name}`);

const skipTests = flag('skip-tests');
const withBuild = flag('build');
const noPush = flag('no-push');
const verifyOnly = flag('verify-only');

const phase = option('phase', '1');
const task = option('task', 'checkpoint');
const nextCommand = option('next', 'node scripts/checkpoint.mjs');

function git(args, options = {}) {
  return run('git', args, options);
}

function step(name, args, options = {}) {
  process.stdout.write(`\n> ${name}\n`);
  const result = run(args[0], args.slice(1), { inherit: true, ...options });
  if (result.ok) pass(name);
  else fail(name);
  return result.ok;
}

function recordCheckpoint(line) {
  const progress = readText('PROGRESS.md');
  if (progress === null) return;
  const entry = `- ${today()} · \`${line}\``;
  if (progress.includes('## Checkpoints')) {
    const updated = progress.replace(/(## Checkpoints\n\n?)/, `$1${entry}\n`);
    writeText('PROGRESS.md', updated);
  } else {
    writeText('PROGRESS.md', `${progress.trimEnd()}\n\n## Checkpoints\n\n${entry}\n`);
  }
}

function readSection(text, title) {
  const start = text.indexOf(`## ${title}`);
  if (start < 0) return '';
  const rest = text.slice(start + title.length + 3);
  const end = rest.indexOf('\n## ');
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}

function envFlags() {
  const status = readText('docs/ENV_STATUS.md') ?? '';
  return /^`?(Environment: .*)`?$/m.exec(status)?.[1]?.replace(/`/g, '') ?? 'Environment: unknown (doctor not run)';
}

function writeHandoff({ sha, branch, pushed, pushNote }) {
  const progress = readText('PROGRESS.md') ?? '';
  const blockers = (readText('BLOCKERS.md') ?? '')
    .split('\n')
    .map((line) => /^\|\s*(B-\d+)\s*\|/.exec(line)?.[1])
    .filter(Boolean);
  const ownerActions = (readText('OWNER_ACTIONS.md') ?? '').match(/^- \[ \]/gm)?.length ?? 0;
  const filesRead = readSection(progress, 'Files read in full (R3)') || 'not recorded yet (R3)';
  const sources = run(process.execPath, ['scripts/verify-sources.mjs', '--json'], { timeout: 60_000 });
  let sourceLine = 'not run';
  try {
    const parsed = JSON.parse(sources.stdout);
    sourceLine = parsed.ok
      ? 'checksums match docs/SOURCES.sha256'
      : `${parsed.mismatched} mismatch(es), ${parsed.missing} missing — see BLOCKERS.md`;
  } catch {
    sourceLine = 'verify-sources did not return JSON';
  }

  const content = `# HANDOFF.md

**Date / model / session:** ${today()} · Buffy (Codebuff) · chat 6f25cf39
**Current phase and milestone:** Phase ${phase} — ${task}
**Last pushed SHA / branch:** ${pushed ? `\`${sha}\`` : 'none'} / \`${branch}\`
**Environment:** ${envFlags()}
**Task in progress and exact next command:** ${task} — \`${nextCommand}\`
**Blockers and pending owner actions:** ${blockers.length ? blockers.join(', ') : 'none recorded'}; ${ownerActions} open owner action(s) in \`OWNER_ACTIONS.md\`
**Files read in full (R3) and checksum status (R2):** ${filesRead.replace(/\n/g, ' ')} — ${sourceLine}
${pushNote ? `\n> ${pushNote}\n` : ''}`;

  writeText('HANDOFF.md', content);
}

function bundleFallback(sha) {
  if (!exists('handoff')) run('mkdir', ['-p', 'handoff']);
  const file = `handoff/${today()}-${sha.slice(0, 7)}.bundle`;
  const result = run('git', ['bundle', 'create', file, '--all'], { timeout: 120_000 });
  if (result.ok) {
    process.stdout.write(`Bundle written: ${file}\n`);
    const actions = readText('OWNER_ACTIONS.md') ?? '';
    if (!actions.includes(file)) {
      writeText(
        'OWNER_ACTIONS.md',
        `${actions.trimEnd()}\n\n## Push (R7)\n\n- [ ] The sandbox has no push credential. Push the branch or apply \`${file}\`\n      (\`git bundle verify\` then \`git fetch ${file}\`). Commit \`${sha}\` holds the checkpoint.\n`,
      );
    }
  } else {
    fail(`git bundle failed: ${result.stderr}`);
  }
}

heading(`Checkpoint — phase ${phase} (${task})`);

// 1. Source integrity (R2). An undocumented mismatch aborts; a mismatch or gap
// already logged in BLOCKERS.md is a warning and work continues (R1).
const sources = run(process.execPath, ['scripts/verify-sources.mjs', '--json'], {
  inherit: false,
  timeout: 60_000,
});
let sourceReport = null;
try {
  sourceReport = JSON.parse(sources.stdout);
} catch {
  fail('verify-sources did not return JSON — checkpoint aborted');
  process.exit(1);
}
const blockersText = readText('BLOCKERS.md') ?? '';
const failingSources = (sourceReport.rows ?? []).filter(
  (row) => !['OK', 'UNCHECKED'].includes(row.status),
);
const undocumented = failingSources.filter((row) => !blockersText.includes(row.path));
for (const row of failingSources) {
  const label = `source ${row.status.toLowerCase()}: ${row.path} — ${row.detail}`;
  if (blockersText.includes(row.path)) process.stdout.write(`WARN  documented blocker ${label}\n`);
  else fail(label);
}
if (undocumented.length > 0) {
  fail('undocumented source mismatch or gap — checkpoint aborted (R2: never edit the checksums)');
  process.exit(1);
}
if (failingSources.length > 0) {
  process.stdout.write('WARN  source gaps are documented in BLOCKERS.md; continuing unrelated work (R1)\n');
} else {
  pass('source integrity');
}

// 2. Environment doctor (R4) — always written before a checkpoint.
step('environment doctor', [process.execPath, 'scripts/doctor.mjs']);

// 3. Secret scan (R7).
if (!step('secret scan', [process.execPath, 'scripts/secret-scan.mjs'])) {
  fail('checkpoint aborted: secret scan found findings');
  process.exit(1);
}

// 4. Checks that apply.
const checks = [
  ['token policy', [npmCmd, 'run', 'verify:tokens']],
  ['contrast (WCAG 2.2 AA)', [npmCmd, 'run', 'verify:contrast']],
  ['typecheck', [npmCmd, 'run', 'typecheck']],
];
if (!skipTests) checks.push(['unit tests', [npmCmd, 'test']]);
if (withBuild) checks.push(['storefront build', [npmCmd, 'run', 'build']], ['api build', [npmCmd, 'run', 'build:api']]);

for (const [name, args] of checks) {
  if (!step(name, args, { timeout: 300_000 })) {
    fail(`checkpoint aborted: ${name} failed`);
    process.exit(1);
  }
}

// 5. Commit.
const branchResult = git(['rev-parse', '--abbrev-ref', 'HEAD']);
const branch = branchResult.stdout;
if (!branchResult.ok) {
  fail('not a git repository');
  process.exit(1);
}
if (branch === 'main' || branch === 'master') {
  fail(`refusing to commit or push on ${branch} (R7)`);
  process.exit(1);
}

const status = git(['status', '--porcelain']).stdout;
if (status) {
  git(['add', '-A']);
  const identity = [];
  if (!git(['config', 'user.name']).stdout) identity.push('-c', 'user.name=Buffy');
  if (!git(['config', 'user.email']).stdout) identity.push('-c', 'user.email=agent@freebuff.local');
  const message = option('message', `checkpoint: phase ${phase} — ${task}`);
  const commit = git([...identity, 'commit', '-m', message], { inherit: true, timeout: 120_000 });
  if (!commit.ok) {
    fail('commit failed');
    process.exit(1);
  }
} else {
  process.stdout.write('No working-tree changes; committing nothing.\n');
}

const sha = git(['rev-parse', 'HEAD']).stdout;
process.stdout.write(`Local HEAD: ${sha} on ${branch}\n`);

// 6. Push and verify (R7). --verify-only re-checks an earlier platform push.
let pushed = false;
let pushNote = '';
if (!verifyOnly) {
  if (noPush) {
    pushNote = 'Push skipped (--no-push). The platform must push this branch; rerun with --verify-only.';
  } else {
    const push = git(['push', 'origin', `HEAD:refs/heads/${branch}`], { inherit: true, timeout: 180_000 });
    if (!push.ok) {
      pushed = false;
      pushNote = 'Push from this shell failed (no credential). Use the platform-managed push, then rerun with --verify-only.';
      process.stdout.write(`\nWARN  ${pushNote}\n`);
      bundleFallback(sha);
    } else {
      pushed = true;
    }
  }
}

if (!pushed) {
  const remote = git(['ls-remote', 'origin', `refs/heads/${branch}`], { timeout: 45_000 });
  const remoteSha = remote.stdout.split(/\s+/)[0] ?? '';
  if (remote.ok && remoteSha === sha) {
    pushed = true;
    process.stdout.write(`Remote SHA verified: ${remoteSha}\n`);
  }
}

if (pushed) {
  const remote = git(['ls-remote', 'origin', `refs/heads/${branch}`], { timeout: 45_000 });
  const remoteSha = remote.stdout.split(/\s+/)[0] ?? '';
  if (remoteSha === sha) {
    pass(`remote ${branch} == local ${sha}`);
  } else {
    pushed = false;
    pushNote = `Remote SHA ${remoteSha || 'unknown'} != local ${sha}: push not verified.`;
    fail(pushNote);
  }
}

// 7. Handoff + progress (R9).
recordCheckpoint(`${phase} · ${task} · ${sha}${pushed ? ' · pushed' : ' · local only'}`);
writeHandoff({ sha, branch, pushed, pushNote });
process.stdout.write('Wrote HANDOFF.md and PROGRESS.md checkpoint entry.\n');

process.stdout.write(
  `\n${envFlags()} | Pushed: ${pushed ? sha : 'none'} | Gate: not evaluated by checkpoint\n`,
);

if (!pushed) {
  fail('checkpoint incomplete: push not verified (R7). At most two more tasks may proceed before stopping.');
  process.exit(3);
}
pass('checkpoint complete');
