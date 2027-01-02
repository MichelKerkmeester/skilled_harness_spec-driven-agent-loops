// ───────────────────────────────────────────────────────────────────
// MODULE: Generate Context Board Refresh
// ───────────────────────────────────────────────────────────────────

// TEST: Generate Context Board Refresh
// Verifies the board rebuild after a full-auto save:
// a stored yes gets its page, and every other packet is left as it was.
import * as fsSync from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { refreshBoardAfterSave } from '../continuity/generate-context';

const tempRoots: string[] = [];
const childPids: number[] = [];

function makeTempPacket(withBoardJson?: string): string {
  const root = fsSync.mkdtempSync(path.join(os.tmpdir(), 'generate-context-board-refresh-'));
  tempRoots.push(root);
  const packetDir = path.join(root, 'specs', 'demo', '001-first');
  fsSync.mkdirSync(packetDir, { recursive: true });
  fsSync.writeFileSync(path.join(packetDir, 'spec.md'), '# Fixture packet\n', 'utf8');
  if (withBoardJson !== undefined) {
    fsSync.writeFileSync(path.join(packetDir, 'board.json'), withBoardJson, 'utf8');
  }
  return packetDir;
}

// A hook the board build loads through NODE_OPTIONS, so a test can make the
// build misbehave while the refresh under test still spawns a real process
// group with a real output cap. The hook starts one child that stays alive and
// writes its pid to the pid file, then ends the build the way the mode names.
// The mode is cleared before the child starts, so the child does not run the
// hook again through the inherited NODE_OPTIONS.
function writeBuildHook(root: string): { hookPath: string; pidFile: string } {
  const hookPath = path.join(root, 'build-hook.cjs');
  const pidFile = path.join(root, 'build-child.pid');
  fsSync.writeFileSync(
    hookPath,
    [
      "'use strict';",
      "const fs = require('node:fs');",
      "const cp = require('node:child_process');",
      'const mode = process.env.BOARD_REFRESH_HOOK_MODE;',
      'if (mode) {',
      '  delete process.env.BOARD_REFRESH_HOOK_MODE;',
      "  const child = cp.spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });",
      '  fs.writeFileSync(process.env.BOARD_REFRESH_HOOK_PIDFILE, String(child.pid));',
      "  if (mode === 'selfkill') {",
      "    process.kill(process.pid, 'SIGKILL');",
      "  } else if (mode === 'overflow') {",
      "    fs.writeSync(2, 'x'.repeat(2 * 1024 * 1024));",
      '    process.exit(0);',
      '  }',
      '}',
      '',
    ].join('\n'),
    'utf8',
  );
  return { hookPath, pidFile };
}

// Arm the hook for one refresh and return the pid file with a disarm that puts
// the environment back the way it was. The disarm is also kept beside the file,
// so a test that fails before it disarms still leaves no armed environment.
let disarmHook: (() => void) | null = null;

function armBuildHook(mode: 'selfkill' | 'overflow'): { pidFile: string; disarm: () => void } {
  const root = fsSync.mkdtempSync(path.join(os.tmpdir(), 'generate-context-board-hook-'));
  tempRoots.push(root);
  const { hookPath, pidFile } = writeBuildHook(root);
  const keys = ['NODE_OPTIONS', 'BOARD_REFRESH_HOOK_MODE', 'BOARD_REFRESH_HOOK_PIDFILE'] as const;
  const previous = keys.map((key) => [key, process.env[key]] as const);
  process.env.NODE_OPTIONS = `--require ${hookPath}`;
  process.env.BOARD_REFRESH_HOOK_MODE = mode;
  process.env.BOARD_REFRESH_HOOK_PIDFILE = pidFile;
  const disarm = () => {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    if (disarmHook === disarm) disarmHook = null;
  };
  disarmHook = disarm;
  return { pidFile, disarm };
}

function readChildPid(pidFile: string): number {
  const pid = Number(fsSync.readFileSync(pidFile, 'utf8'));
  childPids.push(pid);
  return pid;
}

// The group kill is asynchronous, so the check waits out a short deadline
// before it calls a child that is still alive a failure.
function expectProcessEnds(pid: number, label: string): void {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    try {
      process.kill(pid, 0);
    } catch {
      return;
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
  }
  throw new Error(`${label}: process ${pid} is still alive`);
}

describe('generate-context board refresh after save', () => {
  afterEach(() => {
    delete process.env.LOOP_BOARD_TIMEOUT_MS;
    if (disarmHook) disarmHook();
    for (const pid of childPids.splice(0)) {
      try {
        process.kill(pid, 'SIGKILL');
      } catch {
        // The child is already gone.
      }
    }
    for (const tempRoot of tempRoots.splice(0)) {
      fsSync.rmSync(tempRoot, { recursive: true, force: true });
    }
  });

  const pages = (packetDir: string): string[] =>
    fsSync.readdirSync(packetDir).filter((name) => name.endsWith('.html'));

  it('builds the page of a packet with a stored yes', () => {
    const packetDir = makeTempPacket(JSON.stringify({ answer: 'local' }));
    refreshBoardAfterSave(packetDir);
    expect(pages(packetDir)).toHaveLength(1);
  });

  it.each([undefined, JSON.stringify({ answer: 'none' }), '{"answer":"local"'])(
    'writes nothing for the stored answer %s',
    (answer) => {
      const packetDir = makeTempPacket(answer);
      const before = fsSync.readdirSync(packetDir);
      refreshBoardAfterSave(packetDir);
      expect(pages(packetDir)).toHaveLength(0);
      expect(fsSync.readdirSync(packetDir)).toEqual(before);
    },
  );

  it('ends a build that reaches the time limit', () => {
    process.env.LOOP_BOARD_TIMEOUT_MS = '1';
    const packetDir = makeTempPacket(JSON.stringify({ answer: 'local' }));
    refreshBoardAfterSave(packetDir);
    expect(pages(packetDir)).toHaveLength(0);
  });

  it('ends the child a build that kills itself leaves behind', () => {
    const packetDir = makeTempPacket(JSON.stringify({ answer: 'local' }));
    const hook = armBuildHook('selfkill');
    try {
      refreshBoardAfterSave(packetDir);
    } finally {
      hook.disarm();
    }
    const childPid = readChildPid(hook.pidFile);
    expectProcessEnds(childPid, 'the child the build left behind');
    expect(pages(packetDir)).toHaveLength(0);
  });

  it('ends the child a build that prints beyond the output cap leaves behind', () => {
    const packetDir = makeTempPacket(JSON.stringify({ answer: 'local' }));
    const hook = armBuildHook('overflow');
    try {
      refreshBoardAfterSave(packetDir);
    } finally {
      hook.disarm();
    }
    const childPid = readChildPid(hook.pidFile);
    expectProcessEnds(childPid, 'the child the overflowing build left behind');
    expect(pages(packetDir)).toHaveLength(0);
  });
});
