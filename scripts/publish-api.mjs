#!/usr/bin/env node
// scripts/publish-api.mjs — 用 GitHub API + git push 一键发布 jinkoujue
// 用法: node scripts/publish-api.mjs --token ghp_xxx [--owner reflectaura] [--repo jinkoujue] [--dry-run]
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pushHistory } from './push-api.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.github.com';
const REPO_NAME = 'jinkoujue';
const DESC = '大六壬金口诀起盘：四柱、地分、将神、贵神、人元的零依赖实现';
const HOMEPAGE = 'https://www.reflectaura.com/?from=gh-about';
const TOPICS = ['jinkoujue', 'daliuren', 'liuren', 'divination', 'chinese-astrology', 'bazi'];

const opt = { token: process.env.GITHUB_TOKEN || '', owner: '', repo: REPO_NAME, dry: false };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--token') opt.token = argv[++i] || '';
  else if (a === '--owner') opt.owner = argv[++i] || '';
  else if (a === '--repo') opt.repo = argv[++i] || '';
  else if (a === '--dry-run') opt.dry = true;
  else if (a === '--help' || a === '-h') { usage(); process.exit(0); }
  else if (a[0] !== '-') opt.token = a;
  else { console.error('未知参数: ' + a); usage(); process.exit(2); }
}

function usage() {
  console.log(['用法:', '  node scripts/publish-api.mjs --token ghp_xxxxxxxx', '', '可选:', '  --owner <用户名>   默认用 token 对应的账号', '  --repo <仓库名>    默认 jinkoujue', '  --dry-run          只检查，不写任何东西', '', 'token 申请: https://github.com/settings/tokens/new  （勾 repo，有效期 7 天）'].join('\n'));
}

function step(n, msg) { console.log('\n[' + n + '/7] ' + msg); }
function ok(msg) { console.log('  ✔ ' + msg); }
function dim(msg) { console.log('  · ' + msg); }
function die(msg, hint) { console.error('\n✘ ' + msg); if (hint) console.error('  提示: ' + hint); process.exit(1); }

async function api(p, init) {
  const method = (init && init.method) || 'GET';
  const headers = {
    accept: 'application/vnd.github+json',
    authorization: 'Bearer ' + opt.token,
    'x-github-api-version': '2022-11-28',
    'user-agent': 'jinkoujue-publish',
    'content-type': 'application/json',
  };
  const res = await fetch(API + p, {
    method,
    headers,
    body: init && init.body ? JSON.stringify(init.body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = { raw: text }; }
  return { status: res.status, data, scopes: res.headers.get('x-oauth-scopes') || '' };
}

async function graphql(query, variables) {
  const res = await api('/graphql', { method: 'POST', body: { query, variables: variables || {} } });
  if (res.status !== 200) return { status: res.status, data: res.data };
  if (res.data.errors) return { status: 200, errors: res.data.errors, data: res.data.data };
  return { status: 200, data: res.data.data };
}

async function main() {
  if (!opt.token) { usage(); process.exit(2); }

  step(1, '验证 token');
  const me = await api('/user');
  if (me.status === 401) die('token 无效或已过期（HTTP 401）', '重新生成: https://github.com/settings/tokens/new');
  if (me.status !== 200) die('读取账号失败（HTTP ' + me.status + '）', '检查网络是否能访问 api.github.com');
  const owner = opt.owner || me.data.login;
  ok('账号: ' + me.data.login + '，仓库目标: ' + owner + '/' + opt.repo);
  if (me.scopes) {
    if (me.scopes.split(',').map((s) => s.trim()).indexOf('repo') >= 0) ok('权限: 含 repo');
    else die('这个 token 没有 repo 权限', '重新生成时把 repo 整个勾上');
  } else dim('未返回 scopes（fine-grained token 正常）；若后面 403 就换成 classic token');

  step(2, '创建或确认仓库');
  let repoRes = await api('/repos/' + owner + '/' + opt.repo);
  if (repoRes.status === 404) {
    if (opt.dry) die('仓库不存在（dry-run 不创建）', '去掉 --dry-run 再跑一次');
    const created = await api('/user/repos', { method: 'POST', body: {
      name: opt.repo, description: DESC, homepage: HOMEPAGE, private: false,
      has_issues: true, has_discussions: true, has_wiki: false, auto_init: false,
    } });
    if (created.status !== 201) {
      const msg = (created.data && created.data.message) || '';
      die('创建仓库失败（HTTP ' + created.status + '）' + (msg ? '：' + msg : ''), '若名字已被占用，加 --repo jinkoujue-app');
    }
    repoRes = { status: 200, data: created.data };
    ok('已创建公开仓库 ' + created.data.full_name);
  } else if (repoRes.status === 200) {
    ok('仓库已存在，跳过创建: ' + repoRes.data.full_name);
  } else die('读取仓库失败（HTTP ' + repoRes.status + '）');

  step(3, '推送 main 分支（保留全部提交历史）');
  if (opt.dry) dim('dry-run：跳过推送');
  else {
    const url = 'https://x-access-token:' + opt.token + '@github.com/' + owner + '/' + opt.repo + '.git';
    try {
      execFileSync('git', ['-C', ROOT, 'push', '--quiet', '--force', url, 'HEAD:refs/heads/main'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
      ok('推送成功: main');
    } catch (e) {
      const raw = String((e.stderr || '') + (e.stdout || ''));
      const first = raw.split('\n').filter((l) => l.trim()).slice(-2).join(' | ');
      dim('git 直连失败: ' + first);
      dim('改用 GitHub API 推送（只访问 api.github.com）');
      try {
        const info = await pushHistory({ token: opt.token, owner, repo: opt.repo, onProgress: (m) => console.log('  ' + m) });
        ok('API 推送成功: ' + info.sha.slice(0, 7) + '（' + info.commits + ' 个提交）');
      } catch (e2) {
        die('推送彻底失败: ' + (e2 && e2.message ? e2.message : String(e2)), '把这段报错发我');
      }
    }
  }

  step(4, '打开 Discussions 并置顶欢迎帖');
  const patchRepo = await api('/repos/' + owner + '/' + opt.repo, { method: 'PATCH', body: { has_discussions: true } });
  if (patchRepo.status === 200 && patchRepo.data.has_discussions) ok('Discussions 已开启');
  else if (patchRepo.status === 200) die('Discussions 未能开启');
  else dim('设置 Discussions 返回 HTTP ' + patchRepo.status + '（可能已开启）');

  const repoNode = await graphql('query($owner:String!,$name:String!){repository(owner:$owner,name:$name){id discussionCategories(first:20){nodes{id name}}}}', { owner, name: opt.repo });
  let categories = [];
  let repositoryId = '';
  if (repoNode.status === 200 && repoNode.data && repoNode.data.repository) {
    repositoryId = repoNode.data.repository.id;
    categories = repoNode.data.repository.discussionCategories.nodes;
    ok('已有类别: ' + categories.map((c) => c.name).join(', '));
  } else dim('读取讨论类别失败，稍后可在网页手动发帖');

  const want = [
    { name: 'Q&A', emoji: ':speech_balloon:', description: '提问与排盘答疑' },
    { name: 'Ideas', emoji: ':bulb:', description: '功能建议' },
    { name: 'Show and tell', emoji: ':raised_hands:', description: '排盘实例与应验记录' },
  ];
  for (const w of want) {
    if (categories.some((c) => c.name === w.name)) continue;
    if (!repositoryId) break;
    const created = await graphql('mutation($input:CreateDiscussionCategoryInput!){createDiscussionCategory(input:$input){discussionCategory{id name}}}', { input: { repositoryId, name: w.name, emoji: w.emoji, description: w.description } });
    if (created.data && created.data.createDiscussionCategory) {
      const cat = created.data.createDiscussionCategory.discussionCategory;
      categories.push(cat);
      ok('新建类别: ' + cat.name);
    } else dim('类别 ' + w.name + ' 创建失败，可网页手动加');
  }

  const qa = categories.find((c) => c.name === 'Q&A') || categories.find((c) => c.name === 'General');
  if (qa && repositoryId && !opt.dry) {
    const body = [
      '欢迎来到 Discussions 👋',
      '',
      '- 提问请用「问答 / Q&A」，按模板填：起课时间（含时区）、地分、完整课盘输出、你想问哪一位；',
      '- 提建议请用「想法 / Ideas」，附上出处更容易被采纳；',
      '- 排盘实例请用「分享 / Show and tell」，可以事后补应验；',
      '- 提问前先跑 node scripts/selfcheck.mjs，全绿说明是用法问题，把输出贴上来。',
      '',
      '本仓库是传统术数排演工具，结论仅供参考，不构成任何决策依据。',
      '线上排盘：https://www.reflectaura.com',
    ].join('\n');
    const made = await graphql('mutation($input:CreateDiscussionInput!){createDiscussion(input:$input){discussion{id url}}}', { input: { repositoryId, categoryId: qa.id, title: '提问前请看这里（Start here）', body } });
    const disc = made.data && made.data.createDiscussion && made.data.createDiscussion.discussion;
    if (disc) {
      ok('已发布欢迎帖: ' + disc.url);
      const pinned = await graphql('mutation($input:PinDiscussionInput!){pinDiscussion(input:$input){pinnedDiscussion{id}}}', { input: { discussionId: disc.id } });
      if (pinned.data && pinned.data.pinDiscussion) ok('已置顶');
      else dim('置顶失败，可在网页点 ⋯ → Pin discussion');
    } else dim('欢迎帖发布失败（可能已存在同名帖），可网页手动发');
  } else if (opt.dry) dim('dry-run：跳过发帖');

  step(5, '开启 GitHub Pages');
  const pagesGet = await api('/repos/' + owner + '/' + opt.repo + '/pages');
  if (pagesGet.status === 200) ok('Pages 已开启: ' + (pagesGet.data.html_url || ''));
  else if (opt.dry) dim('dry-run：跳过 Pages');
  else {
    const pages = await api('/repos/' + owner + '/' + opt.repo + '/pages', { method: 'POST', body: { source: { branch: 'main', path: '/' } } });
    if (pages.status === 201 || pages.status === 409) ok('Pages 已开启: https://' + owner + '.github.io/' + opt.repo + '/');
    else dim('Pages 开启返回 HTTP ' + pages.status + '，可稍后在 Settings → Pages 手动选 main / root');
  }

  step(6, '填写 About：描述、网站、话题');
  if (!opt.dry) {
    const about = await api('/repos/' + owner + '/' + opt.repo, { method: 'PATCH', body: { description: DESC, homepage: HOMEPAGE } });
    if (about.status === 200) ok('描述与网站已写入');
    const topics = await api('/repos/' + owner + '/' + opt.repo + '/topics', { method: 'PUT', body: { names: TOPICS } });
    if (topics.status === 200) ok('话题: ' + topics.data.names.join(', '));
    else dim('话题写入返回 HTTP ' + topics.status + '');
  } else dim('dry-run：跳过 About');

  step(7, '发布 v1.1.0');
  const tag = 'v1.1.0';
  const rel = await api('/repos/' + owner + '/' + opt.repo + '/releases/tags/' + tag);
  if (rel.status === 200) ok('版本已存在: ' + rel.data.html_url);
  else if (opt.dry) dim('dry-run：跳过 Release');
  else {
    const body = [
      '线上平台署名、讨论区模板与推广流程',
      '',
      '- 课盘文本、网页卡片/页脚、JSON branding 统一带出「· 线上排盘 www.reflectaura.com」',
      '- CLI -b / --no-brand 可关闭署名',
      '- 讨论区问答/建议/实例三个发帖模板',
      '- docs/promotion.md 推广手册，docs/step-by-step.md 上架手册',
      '- 自检增至 11 项',
    ].join('\n');
    const made = await api('/repos/' + owner + '/' + opt.repo + '/releases', { method: 'POST', body: { tag_name: tag, name: tag, body, target_commitish: 'main', draft: false, prerelease: false } });
    if (made.status === 201) ok('已发布: ' + made.data.html_url);
    else dim('Release 发布返回 HTTP ' + made.status + '，可网页手动 Draft a new release');
  }

  console.log('\n完成。检查这几个地址:');
  console.log('  仓库   https://github.com/' + owner + '/' + opt.repo);
  console.log('  讨论区 https://github.com/' + owner + '/' + opt.repo + '/discussions');
  console.log('  网页   https://' + owner + '.github.io/' + opt.repo + '/');
  console.log('  版本   https://github.com/' + owner + '/' + opt.repo + '/releases');
  console.log('\n完成后请立刻删除 token: https://github.com/settings/tokens');
}

main().catch((e) => die('未预期的错误: ' + (e && e.message ? e.message : String(e))));
