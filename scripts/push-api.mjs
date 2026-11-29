// scripts/push-api.mjs — 走 GitHub REST API 推送提交（当 git push 被网络挡住时使用）
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API = 'https://api.github.com';

function gitText(args) {
  return execFileSync('git', ['-C', ROOT].concat(args), { encoding: 'utf8', maxBuffer: 128 * 1024 * 1024 });
}

function gitBuf(args) {
  return execFileSync('git', ['-C', ROOT].concat(args), { maxBuffer: 128 * 1024 * 1024 });
}

function parseSignature(line) {
  const m = line.match(/^(\w+) (.*) <([^>]*)> (\d+) ([+-]\d{4})$/);
  if (!m) return null;
  return { name: m[2], email: m[3], date: new Date(Number(m[4]) * 1000).toISOString() };
}

function readCommit(sha) {
  const raw = gitText(['cat-file', '-p', sha]);
  const cut = raw.indexOf('\n\n');
  const head = cut >= 0 ? raw.slice(0, cut) : raw;
  const message = cut >= 0 ? raw.slice(cut + 2) : '';
  let tree = '';
  const parents = [];
  let author = null;
  let committer = null;
  for (const line of head.split('\n')) {
    if (line.indexOf('tree ') === 0) tree = line.slice(5);
    else if (line.indexOf('parent ') === 0) parents.push(line.slice(7));
    else if (line.indexOf('author ') === 0) author = parseSignature(line);
    else if (line.indexOf('committer ') === 0) committer = parseSignature(line);
  }
  return { sha, tree, parents, message, author, committer };
}

function readTree(sha) {
  const buf = gitBuf(['ls-tree', '-r', '-z', sha]);
  const out = [];
  for (const rec of buf.toString('utf8').split('\0')) {
    if (!rec) continue;
    const tab = rec.indexOf('\t');
    if (tab < 0) continue;
    const meta = rec.slice(0, tab).split(' ');
    if (meta[1] !== 'blob') continue;
    out.push({ mode: meta[0], sha: meta[2], path: rec.slice(tab + 1) });
  }
  return out;
}

export async function pushHistory({ token, owner, repo, branch, onProgress }) {
  const log = onProgress || function () {};
  const target = branch || 'main';
  const headers = {
    accept: 'application/vnd.github+json',
    authorization: 'Bearer ' + token,
    'x-github-api-version': '2022-11-28',
    'user-agent': 'jinkoujue-push',
    'content-type': 'application/json',
  };
  const req = async (p, init) => {
    const r = await fetch(API + p, {
      method: (init && init.method) || 'GET',
      headers,
      body: init && init.body ? JSON.stringify(init.body) : undefined,
    });
    const txt = await r.text();
    let data = null;
    try { data = txt ? JSON.parse(txt) : null; } catch (e) { data = { raw: txt }; }
    return { status: r.status, data };
  };

  const prefix = '/repos/' + owner + '/' + repo;
  const shas = gitText(['rev-list', '--reverse', 'HEAD']).trim().split('\n').filter(Boolean);
  log('本地提交数: ' + shas.length);
  const blobCache = new Map();
  let apiParent = null;
  let lastSha = null;
  let i = 0;
  for (const sha of shas) {
    i += 1;
    const c = readCommit(sha);
    const entries = readTree(c.tree);
    const treeEntries = [];
    for (const e of entries) {
      let blobSha = blobCache.get(e.sha);
      if (!blobSha) {
        const buf = gitBuf(['cat-file', 'blob', e.sha]);
        const up = await req(prefix + '/git/blobs', { method: 'POST', body: { content: buf.toString('base64'), encoding: 'base64' } });
        if (up.status !== 201) throw new Error('上传 blob 失败 HTTP ' + up.status + ': ' + JSON.stringify(up.data).slice(0, 200));
        blobSha = up.data.sha;
        blobCache.set(e.sha, blobSha);
      }
      treeEntries.push({ path: e.path, mode: e.mode, type: 'blob', sha: blobSha });
    }
    const treeRes = await req(prefix + '/git/trees', { method: 'POST', body: { tree: treeEntries } });
    if (treeRes.status !== 201) throw new Error('建 tree 失败 HTTP ' + treeRes.status + ': ' + JSON.stringify(treeRes.data).slice(0, 300));
    const commitBody = {
      message: c.message,
      tree: treeRes.data.sha,
      parents: apiParent ? [apiParent] : [],
      author: c.author,
      committer: c.committer,
    };
    const commitRes = await req(prefix + '/git/commits', { method: 'POST', body: commitBody });
    if (commitRes.status !== 201) throw new Error('建 commit 失败 HTTP ' + commitRes.status + ': ' + JSON.stringify(commitRes.data).slice(0, 300));
    apiParent = commitRes.data.sha;
    lastSha = commitRes.data.sha;
    log('  [' + i + '/' + shas.length + '] ' + c.message.split('\n')[0].slice(0, 40) + ' -> ' + lastSha.slice(0, 7));
  }

  const refPath = '/repos/' + owner + '/' + repo + '/git/refs/heads/' + target;
  const existing = await req(refPath);
  if (existing.status === 200) {
    const upd = await req(refPath, { method: 'PATCH', body: { sha: lastSha, force: true } });
    if (upd.status !== 200) throw new Error('更新分支失败 HTTP ' + upd.status + ': ' + JSON.stringify(upd.data).slice(0, 300));
    log('已覆盖远端 ' + target + ' 分支（原历史被完整历史替换）');
  } else {
    const made = await req('/repos/' + owner + '/' + repo + '/git/refs', { method: 'POST', body: { ref: 'refs/heads/' + target, sha: lastSha } });
    if (made.status !== 201) throw new Error('创建分支失败 HTTP ' + made.status + ': ' + JSON.stringify(made.data).slice(0, 300));
    log('已创建远端 ' + target + ' 分支');
  }

  const patchRepo = await req('/repos/' + owner + '/' + repo, { method: 'PATCH', body: { default_branch: target } });
  if (patchRepo.status === 200) log('默认分支设为 ' + target);
  return { sha: lastSha, commits: shas.length };
}
