#!/usr/bin/env node
// install.mjs — 一键安装 agent-guidelines 到 Claude Code / Cursor / Codex / 通用 Skill
//
// 用法：
//   node install.mjs                 # 项目级装 claude+cursor+codex（软链）
//   node install.mjs --global        # 装到全局配置目录
//   node install.mjs --claude        # 只装 Claude Code
//   node install.mjs --cursor --copy # Cursor 用拷贝而非软链
//   node install.mjs --skill         # 作为通用 Skill 软链到 skills 目录
//   node install.mjs --all --global  # 全部平台装到全局

import {
  existsSync, mkdirSync, readlinkSync, symlinkSync, copyFileSync, renameSync,
} from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { homedir } from 'node:os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repo = __dirname;
const cwd = process.cwd();
const home = homedir();

const targets = {
  claude: {
    label: 'Claude Code',
    src: join(repo, 'CLAUDE.md'),
    proj: join(cwd, 'CLAUDE.md'),
    global: join(home, '.claude', 'CLAUDE.md'),
  },
  cursor: {
    label: 'Cursor',
    src: join(repo, '.cursor', 'rules', 'agent-guidelines.mdc'),
    proj: join(cwd, '.cursor', 'rules', 'agent-guidelines.mdc'),
    global: join(home, '.cursor', 'rules', 'agent-guidelines.mdc'),
  },
  codex: {
    label: 'Codex',
    src: join(repo, 'AGENTS.md'),
    proj: join(cwd, 'AGENTS.md'),
    global: join(home, '.codex', 'AGENTS.md'),
  },
  skill: {
    label: '通用 Skill (workbuddy/claude)',
    src: repo,
    proj: join(cwd, 'agent-guidelines'),
    global: join(home, '.workbuddy', 'skills', 'agent-guidelines'),
    isDir: true,
  },
};

function backupIfNeeded(target) {
  if (!existsSync(target)) return;
  // 已是软链且指向本仓库 → 跳过
  try {
    const link = readlinkSync(target);
    if (resolve(link) === resolve(repo) || link === repo) {
      console.log('   ↳ 已软链到本仓库，跳过');
      return 'skip';
    }
  } catch {
    // 不是软链，继续备份
  }
  const bak = `${target}.bak`;
  renameSync(target, bak);
  console.log(`   ↳ 已备份原文件 → ${bak}`);
}

function place(t, scope, useCopy) {
  const dest = scope === 'global' ? t.global : t.proj;
  const destDir = dirname(dest);
  if (!existsSync(destDir)) mkdirSync(destDir, { recursive: true });

  const flag = backupIfNeeded(dest);
  if (flag === 'skip') return;

  if (t.isDir) {
    // 目录（Skill）只支持软链
    symlinkSync(t.src, dest);
    console.log(`✅ ${t.label} (${scope}) → ${dest} [软链目录]`);
  } else if (useCopy) {
    copyFileSync(t.src, dest);
    console.log(`✅ ${t.label} (${scope}) → ${dest} [拷贝]`);
  } else {
    symlinkSync(t.src, dest);
    console.log(`✅ ${t.label} (${scope}) → ${dest} [软链]`);
  }
}

function main() {
  const { values } = parseArgs({
    options: {
      global: { type: 'boolean', short: 'g' },
      claude: { type: 'boolean' },
      cursor: { type: 'boolean' },
      codex: { type: 'boolean' },
      skill: { type: 'boolean' },
      all: { type: 'boolean' },
      copy: { type: 'boolean' },
    },
  });

  const scope = values.global ? 'global' : 'proj';
  const useCopy = !!values.copy;

  const chosen = [];
  if (values.claude) chosen.push('claude');
  if (values.cursor) chosen.push('cursor');
  if (values.codex) chosen.push('codex');
  if (values.skill) chosen.push('skill');
  if (chosen.length === 0) chosen.push('claude', 'cursor', 'codex'); // 默认全装项目级

  console.log(`\n📦 agent-guidelines 安装（${scope === 'global' ? '全局' : '项目级'}，${useCopy ? '拷贝' : '软链'}）\n`);
  for (const key of chosen) place(targets[key], scope, useCopy);
  console.log(`\n✅ 完成。${scope === 'proj' ? '重启/刷新你的 AI 工具以加载。' : '新会话生效。'}`);
  console.log('   Cursor 的 .mdc 已设 alwaysApply: true，软链后即自动生效。\n');
}

main();
