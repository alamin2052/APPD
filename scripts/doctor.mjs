#!/usr/bin/env node
// R4: dependency-free environment doctor. Checks the capability flags, prints a
// table, and writes docs/ENV_STATUS.md. Never prints secret values.
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import {
  capture,
  exists,
  heading,
  loadEnvFiles,
  readText,
  repoRoot,
  run,
  today,
  writeText,
} from './lib/run.mjs';

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const noWrite = args.includes('--no-write');

loadEnvFiles();

const results = [];
function record(flag, status, detail, version = '') {
  results.push({ flag, status, detail, version });
}

function git(args_, options = {}) {
  return capture('git', args_, options);
}

// ---------------------------------------------------------------- CAP_PUSH
function checkPush() {
  const remote = git(['remote', 'get-url', 'origin']);
  if (!remote.ok) {
    record('CAP_PUSH', 'FAIL', 'no git remote named "origin"');
    return;
  }
  const branchResult = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  const branch = branchResult.stdout;
  if (!branchResult.ok || !branch) {
    record('CAP_PUSH', 'FAIL', 'could not determine the working branch');
    return;
  }
  if (branch === 'main' || branch === 'master') {
    record('CAP_PUSH', 'FAIL', `on protected branch "${branch}"; pushes must use a working branch`);
    return;
  }
  const dryRun = git(['push', '--dry-run', 'origin', `HEAD:refs/heads/${branch}`], {
    timeout: 45_000,
  });
  if (dryRun.ok) {
    record('CAP_PUSH', 'PASS', `git push --dry-run ok on ${branch}`, branch);
    return;
  }
  const reason = (dryRun.error?.message || dryRun.stderr || dryRun.stdout || 'unknown error')
    .split('\n')
    .filter(Boolean)[0];
  const reachable = git(['ls-remote', '--heads', 'origin'], { timeout: 30_000 }).ok;
  record(
    'CAP_PUSH',
    'FAIL',
    `git push --dry-run failed: ${reason}. Remote ${reachable ? 'is' : 'is not'} readable anonymously. ` +
      'A platform-managed push must complete the checkpoint (R7).',
    branch,
  );
}

// -------------------------------------------------------------- CAP_DOCKER
function checkDocker() {
  const version = run('docker', ['--version'], { timeout: 15_000 });
  if (!version.ok) {
    record('CAP_DOCKER', 'FAIL', 'docker CLI not installed');
    return;
  }
  const info = run('docker', ['info', '--format', '{{.ServerVersion}}'], { timeout: 20_000 });
  if (!info.ok) {
    record('CAP_DOCKER', 'FAIL', `daemon not reachable (${version.stdout || 'docker present'})`);
    return;
  }
  record('CAP_DOCKER', 'PASS', 'daemon reachable', info.stdout);
}

// ------------------------------------------------------------------ CAP_DB
function parseUrl(value) {
  try {
    const url = new URL(value);
    return {
      host: url.hostname,
      port: Number(url.port || (url.protocol.startsWith('redis') ? 6379 : 5432)),
      user: decodeURIComponent(url.username || ''),
      password: decodeURIComponent(url.password || ''),
      database: url.pathname.replace(/^\//, '') || undefined,
    };
  } catch {
    return null;
  }
}

function tcpProbe(host, port, timeoutMs = 3000) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const done = (ok, detail) => {
      socket.destroy();
      resolve({ ok, detail });
    };
    socket.setTimeout(timeoutMs);
    socket.once('connect', () => done(true, 'tcp reachable'));
    socket.once('timeout', () => done(false, 'tcp timeout'));
    socket.once('error', (error) => done(false, error.code || 'tcp error'));
  });
}

async function checkDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    record('CAP_DB', 'FAIL', 'DATABASE_URL is not set (.env or environment)');
    return;
  }
  const parsed = parseUrl(url);
  if (!parsed) {
    record('CAP_DB', 'FAIL', 'DATABASE_URL is not a valid URL');
    return;
  }
  const psql = run('psql', ['--version'], { timeout: 10_000 });
  if (!psql.ok) {
    const tcp = await tcpProbe(parsed.host, parsed.port);
    record(
      'CAP_DB',
      'FAIL',
      `${tcp.detail}; psql client not installed, so credentials and server version are unverified`,
    );
    return;
  }
  const query = run('psql', [url, '-tAc', 'show server_version'], { timeout: 25_000 });
  if (!query.ok) {
    record('CAP_DB', 'FAIL', `psql could not authenticate or query: ${firstLine(query.stderr)}`);
    return;
  }
  const version = query.stdout;
  const major = Number.parseInt(version, 10);
  if (!Number.isFinite(major) || major < 17) {
    record('CAP_DB', 'FAIL', `server_version ${version} is older than 17`, version);
    return;
  }
  record('CAP_DB', 'PASS', `authenticated query ok (${parsed.database ?? 'default database'})`, version);
}

function firstLine(text) {
  return String(text || '').split('\n').filter(Boolean)[0] ?? '';
}

// --------------------------------------------------------------- CAP_REDIS
function redisCommand(socket, command) {
  socket.write(`${command}\r\n`);
}

async function checkRedis() {
  const url = process.env.REDIS_URL;
  if (!url) {
    record('CAP_REDIS', 'FAIL', 'REDIS_URL is not set (.env or environment)');
    return;
  }
  const parsed = parseUrl(url);
  if (!parsed) {
    record('CAP_REDIS', 'FAIL', 'REDIS_URL is not a valid URL');
    return;
  }
  const reply = await new Promise((resolve) => {
    const socket = net.createConnection({ host: parsed.host, port: parsed.port });
    let buffer = '';
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(4000);
    socket.once('connect', () => {
      if (parsed.password) redisCommand(socket, `AUTH ${parsed.password}`);
      redisCommand(socket, 'PING');
    });
    socket.on('data', (chunk) => {
      buffer += chunk.toString();
      if (buffer.includes('+PONG')) finish({ ok: true, detail: '+PONG' });
      else if (buffer.startsWith('-')) finish({ ok: false, detail: firstLine(buffer) });
    });
    socket.once('timeout', () => finish({ ok: false, detail: 'timeout' }));
    socket.once('error', (error) => finish({ ok: false, detail: error.code || 'connection error' }));
  });
  record('CAP_REDIS', reply.ok ? 'PASS' : 'FAIL', `redis ${parsed.host}:${parsed.port} ${reply.detail}`);
}

// ------------------------------------------------------------- CAP_BROWSER
function browserProbe() {
  return run(process.execPath, [path.join('scripts', 'lib', 'browser-probe.mjs')], {
    timeout: 120_000,
  });
}

function checkBrowser() {
  let probe = browserProbe();
  let viaWrapper = false;
  if (!probe.ok && exists('scripts/pw-env.sh') && !process.env.LD_LIBRARY_PATH) {
    const wrapped = run(
      'bash',
      ['-c', 'source scripts/pw-env.sh >/dev/null 2>&1; node scripts/lib/browser-probe.mjs'],
      { timeout: 150_000 },
    );
    if (wrapped.ok) {
      probe = wrapped;
      viaWrapper = true;
    }
  }
  if (!probe.ok) {
    let detail = firstLine(probe.stderr) || 'launch failed';
    try {
      detail = JSON.parse(probe.stdout).error ?? detail;
    } catch {
      /* keep the stderr line */
    }
    record('CAP_BROWSER', 'FAIL', `Chromium did not render: ${detail}`);
    return;
  }
  const info = JSON.parse(probe.stdout);
  record(
    'CAP_BROWSER',
    'PASS',
    `Chromium rendered a page${viaWrapper ? ' (via scripts/pw-env.sh)' : ''}`,
    info.version ?? '',
  );
}

// ---------------------------------------------------------------- CAP_NODE
function checkNode() {
  const decisions = readText('DECISIONS.md') ?? '';
  const nodeMatch = /Node\.js\s+\*\*(\d+)\.(\d+)\.(\d+)\*\*/.exec(decisions);
  const npmMatch = /npm\s+\*\*(\d+)\.(\d+)\.(\d+)\*\*/.exec(decisions);
  const actualNode = process.versions.node;
  const npmVersion = run('npm', ['--version'], { timeout: 20_000 }).stdout;
  const actualNpm = npmVersion || 'unknown';
  if (!nodeMatch || !npmMatch) {
    record(
      'CAP_NODE',
      'FAIL',
      'DECISIONS.md does not record the expected Node and npm versions',
      `${actualNode} / npm ${actualNpm}`,
    );
    return;
  }
  const expectedNode = `${nodeMatch[1]}.${nodeMatch[2]}.${nodeMatch[3]}`;
  const expectedNpm = `${npmMatch[1]}.${npmMatch[2]}.${npmMatch[3]}`;
  const nodeOk = actualNode.split('.')[0] === expectedNode.split('.')[0];
  const npmOk = actualNpm.split('.')[0] === expectedNpm.split('.')[0];
  record(
    'CAP_NODE',
    nodeOk && npmOk ? 'PASS' : 'FAIL',
    `node ${actualNode} (expected ${expectedNode}), npm ${actualNpm} (expected ${expectedNpm})`,
    `node ${actualNode} / npm ${actualNpm}`,
  );
}

checkPush();
checkDocker();
await checkDatabase();
await checkRedis();
checkBrowser();
checkNode();

// ------------------------------------------------------------------ report
const flags = results.map((row) => `${row.flag}=${row.status}`);
const summary = `Environment: ${flags.join(' ')}`;
const allPass = results.every((row) => row.status === 'PASS');

const lines = [
  '# ENV_STATUS.md',
  '',
  `Generated by \`node scripts/doctor.mjs\` on ${today()} (R4). Do not hand-edit; rerun the doctor.`,
  '',
  `Platform: ${process.platform} ${process.arch} · Node ${process.versions.node} · cwd \`${repoRoot}\``,
  '',
  '| Flag | Status | Version | Detail |',
  '|---|---|---|---|',
  ...results.map(
    (row) =>
      `| \`${row.flag}\` | **${row.status}** | ${row.version ? `\`${row.version}\`` : '—'} | ${row.detail.replace(/\|/g, '\\|')} |`,
  ),
  '',
  `\`${summary}\``,
  '',
  allPass
    ? 'All capabilities present. Real-database and browser evidence can be produced here.'
    : 'Missing capabilities: affected tasks are marked `BLOCKED-ENV` in `TASKS.md` (R5). Real-database evidence must come from CI service containers (R6 option 3) or an environment with the flag passing.',
  '',
];

if (!noWrite) writeText('docs/ENV_STATUS.md', `${lines.join('\n')}\n`);

heading('Environment doctor (R4)');
for (const row of results) {
  const line = `${row.status.padEnd(5)} ${row.flag.padEnd(11)} ${row.version ? `${row.version}  ` : ''}${row.detail}`;
  if (row.status === 'PASS') process.stdout.write(`${line}\n`);
  else process.stderr.write(`${line}\n`);
}
process.stdout.write(`\n${summary}\n`);
if (!noWrite) process.stdout.write('Wrote docs/ENV_STATUS.md\n');

if (strict && !allPass) process.exit(1);
