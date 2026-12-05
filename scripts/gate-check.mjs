#!/usr/bin/env node
// R8: a phase is passed only when every evidence file exists, CI is green on the
// pushed commit, no task of the phase is BLOCKED-ENV, and the UI conformance
// evidence for the phase is present. This script never edits a gate or CI file.
import fs from 'node:fs';
import path from 'node:path';
import { capture, exists, heading, readText, repoRoot, run } from './lib/run.mjs';

const argv = process.argv.slice(2);
function option(name, fallback = '') {
  const index = argv.indexOf(`--${name}`);
  return index >= 0 && argv[index + 1] && !argv[index + 1].startsWith('--')
    ? argv[index + 1]
    : fallback;
}
const phase = option('phase', '1');
const runCommands = argv.includes('--run');
const asJson = argv.includes('--json');
const gateFile = `docs/gates/phase-${phase}.json`;

const checks = [];
function check(name, ok, detail) {
  checks.push({ name, ok, detail });
}

const gateText = readText(gateFile);
if (gateText === null) {
  check('gate file', false, `${gateFile} is missing`);
} else {
  let gate = null;
  try {
    gate = JSON.parse(gateText);
  } catch (error) {
    check('gate file', false, `${gateFile} is not valid JSON: ${error.message}`);
  }
  if (gate) {
    // 1. Evidence files.
    for (const item of gate.evidence ?? []) {
      const file = typeof item === 'string' ? item : item.path;
      const absolute = path.join(repoRoot, file);
      if (!fs.existsSync(absolute)) {
        check(`evidence: ${file}`, false, 'missing');
        continue;
      }
      const bytes = fs.statSync(absolute).size;
      if (bytes === 0) {
        check(`evidence: ${file}`, false, 'empty file');
        continue;
      }
      if (typeof item === 'object' && item.parse === 'json') {
        try {
          JSON.parse(fs.readFileSync(absolute, 'utf8'));
          check(`evidence: ${file}`, true, `${bytes} bytes, valid JSON`);
        } catch (error) {
          check(`evidence: ${file}`, false, `invalid JSON: ${error.message}`);
        }
        continue;
      }
      check(`evidence: ${file}`, true, `${bytes} bytes`);
    }

    // 1b. Every owner source listed in docs/SOURCES.sha256 matches its checksum.
    if (exists('docs/SOURCES.sha256')) {
      const sources = run(process.execPath, ['scripts/verify-sources.mjs', '--json'], { timeout: 60_000 });
      let report = null;
      try {
        report = JSON.parse(sources.stdout);
      } catch {
        report = null;
      }
      if (!report) {
        check('owner sources match docs/SOURCES.sha256', false, 'verify-sources did not return JSON');
      } else {
        const bad = (report.rows ?? []).filter((row) => !['OK', 'UNCHECKED'].includes(row.status));
        check(
          'owner sources match docs/SOURCES.sha256',
          report.ok === true,
          report.ok ? 'all listed sources match' : bad.map((row) => `${row.status} ${row.path}`).join('; '),
        );
      }
    }

    // 2. No task of this phase is BLOCKED-ENV.
    const tasks = readText('TASKS.md') ?? '';
    const blocked = tasks
      .split('\n')
      .filter((line) => line.includes('BLOCKED-ENV'))
      .filter((line) => line.includes(`P${phase}-`) || line.includes(`| ${phase} |`));
    check(
      'no BLOCKED-ENV task in this phase',
      blocked.length === 0,
      blocked.length ? `${blocked.length} task(s): ${blocked.map((line) => line.split('|')[1]?.trim()).join(', ')}` : 'none',
    );

    // 3. UI conformance evidence for the phase.
    for (const file of gate.uiConformance?.evidence ?? []) {
      const exists_ = exists(file);
      check(`ui conformance: ${file}`, exists_, exists_ ? 'present' : 'missing');
    }
    const report = readText('docs/ui/conformance/gallery-report.json');
    if (report) {
      try {
        const parsed = JSON.parse(report);
        const failures = Array.isArray(parsed.failures) ? parsed.failures.length : 0;
        const serious = (parsed.runs ?? []).reduce(
          (sum, item) => sum + (item.axe?.seriousOrCritical ?? 0),
          0,
        );
        check('ui conformance: axe/keyboard report', failures === 0 && serious === 0, `${failures} failure(s), ${serious} serious/critical`);
      } catch (error) {
        check('ui conformance: axe/keyboard report', false, `unreadable: ${error.message}`);
      }
    }

    // 4. Remote CI green on the pushed commit.
    const sha = run('git', ['rev-parse', 'HEAD']).stdout;
    const branch = run('git', ['rev-parse', '--abbrev-ref', 'HEAD']).stdout;
    const remoteUrl = run('git', ['remote', 'get-url', 'origin']).stdout;
    const remote = run('git', ['ls-remote', 'origin', `refs/heads/${branch}`], { timeout: 45_000 })
      .stdout.split(/\s+/)[0];
    if (!sha) {
      check('CI green on pushed commit', false, 'no git HEAD');
    } else if (!remote || remote !== sha) {
      check('CI green on pushed commit', false, `HEAD ${sha} is not the pushed SHA of ${branch}`);
    } else {
      const ci = readCiStatus({ sha, remoteUrl, workflow: gate.ci?.workflow });
      check('CI green on pushed commit', ci.ok, ci.detail);
    }

    // 5. Optional command evidence.
    if (runCommands) {
      for (const command of gate.commands ?? []) {
        const args = Array.isArray(command.args) ? command.args : [];
        const result = capture(command.cmd ?? process.execPath, command.cmd ? args : [command.script]);
        check(`command: ${command.name}`, result.ok, result.ok ? 'exit 0' : firstLine(result.stderr));
      }
    }
  }
}

function firstLine(text) {
  return String(text || '').split('\n').filter(Boolean)[0] ?? 'failed';
}

function readCiStatus({ sha, remoteUrl, workflow }) {
  const repo = /github\.com[:/]([^/]+)\/([^/.]+)(?:\.git)?/.exec(remoteUrl ?? '');
  if (!repo) return { ok: false, detail: 'origin is not a GitHub repository' };
  const slug = `${repo[1]}/${repo[2]}`;

  if (run('gh', ['--version'], { timeout: 10_000 }).ok) {
    const result = run(
      'gh',
      ['run', 'list', '--repo', slug, '--commit', sha, '--limit', '20', '--json', 'workflowName,status,conclusion,headSha'],
      { timeout: 45_000 },
    );
    if (!result.ok) return { ok: false, detail: `gh run list failed: ${firstLine(result.stderr)}` };
    let runs = [];
    try {
      runs = JSON.parse(result.stdout);
    } catch {
      return { ok: false, detail: 'gh returned unreadable JSON' };
    }
    return summariseRuns(runs, sha, workflow);
  }

  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) {
    return {
      ok: false,
      detail: 'no gh CLI and no GITHUB_TOKEN/GH_TOKEN in the environment; CI status cannot be verified',
    };
  }
  const result = capture(
    'curl',
    [
      '-sS',
      '-H',
      `Authorization: Bearer ${token}`,
      '-H',
      'Accept: application/vnd.github+json',
      `https://api.github.com/repos/${slug}/actions/runs?head_sha=${sha}&per_page=20`,
    ],
    { timeout: 45_000 },
  );
  if (!result.ok) return { ok: false, detail: 'GitHub API request failed' };
  try {
    const parsed = JSON.parse(result.stdout);
    const runs = (parsed.workflow_runs ?? []).map((item) => ({
      workflowName: item.name,
      status: item.status === 'completed' ? 'completed' : item.status,
      conclusion: item.conclusion,
      headSha: item.head_sha,
    }));
    return summariseRuns(runs, sha, workflow);
  } catch {
    return { ok: false, detail: 'GitHub API returned unreadable JSON' };
  }
}

function summariseRuns(runs, sha, workflow) {
  const relevant = workflow ? runs.filter((item) => item.workflowName === workflow) : runs;
  if (!relevant.length) return { ok: false, detail: `no CI run found for ${sha}` };
  const bad = relevant.filter((item) => item.conclusion !== 'success');
  if (bad.length) {
    return {
      ok: false,
      detail: bad.map((item) => `${item.workflowName}: ${item.status}/${item.conclusion}`).join('; '),
    };
  }
  return { ok: true, detail: `${relevant.length} run(s) succeeded on ${sha}` };
}

const passed = checks.length > 0 && checks.every((item) => item.ok);

if (asJson) {
  process.stdout.write(`${JSON.stringify({ phase: Number(phase), passed, checks }, null, 2)}\n`);
} else {
  heading(`Gate check — phase ${phase} (R8)`);
  for (const item of checks) {
    const line = `${item.ok ? 'PASS' : 'FAIL'}  ${item.name} — ${item.detail}`;
    if (item.ok) process.stdout.write(`${line}\n`);
    else process.stderr.write(`${line}\n`);
  }
  process.stdout.write(
    `\nGate phase ${phase}: ${passed ? 'PASSED' : 'NOT PASSED'}${passed ? '' : ' — see the FAIL lines above'}\n`,
  );
}

process.exit(passed ? 0 : 1);
