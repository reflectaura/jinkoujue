#!/usr/bin/env node
/**
 * 零依赖静态服务器 + JSON 接口，用于本地预览与给 AI 平台当工具调用。
 *
 *   node serve.mjs                     # http://127.0.0.1:8080，只监听本机
 *   node serve.mjs 3000
 *   node serve.mjs 8080 0.0.0.0        # 显式暴露到局域网/公网（谨慎）
 *
 * 默认只绑定 127.0.0.1：接口不会被同网段其他设备访问，也不需要域名或备案。
 * 要让手机、别的电脑或平台插件访问，才需要改成 0.0.0.0 并自行处理防火墙/HTTPS。
 *
 * 接口：
 *   GET  /api/health
 *   GET  /api/chart?at=2024-06-01%2014:30&difeng=午&lon=116.4&mode=zhongqi&daynight=auto
 *   POST /api/chart   {"at":"2024-06-01 14:30","difeng":"午","longitude":116.4}
 *        ?format=text 返回课盘纯文本
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { VERSION } from "./src/index.mjs";
import { CORS, handleChartRequest, handleHealth } from "./src/api/handler.mjs";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.argv[2] ?? process.env.PORT ?? 8080);
const host = process.argv[3] ?? process.env.HOST ?? "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};


function json(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...CORS });
  res.end(JSON.stringify(payload));
}

function readBody(req, limit = 65536) {
  return new Promise((resolveBody, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limit) {
        reject(new Error("请求体过大"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolveBody(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function serveApi(req, res, url) {
  const format = (url.searchParams.get("format") || "json").toLowerCase();

  if (url.pathname === "/api/health") {
    const out = handleHealth(VERSION);
    res.writeHead(out.status, { "content-type": out.contentType, ...CORS });
    res.end(out.body);
    return;
  }

  let params = Object.fromEntries(url.searchParams.entries());
  if (req.method === "POST") {
    try {
      const raw = await readBody(req);
      const body = raw ? JSON.parse(raw) : {};
      params = { ...params, ...body };
    } catch (err) {
      json(res, 400, { ok: false, error: "请求体不是合法 JSON：" + err.message });
      return;
    }
  } else if (req.method !== "GET") {
    json(res, 405, { ok: false, error: "只支持 GET / POST" });
    return;
  }

  const out = handleChartRequest({ method: req.method, params, format });
  res.writeHead(out.status, { "content-type": out.contentType, ...CORS });
  res.end(out.body);
}

async function serveStatic(req, res, url) {
  try {
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith("/")) pathname += "index.html";
    const target = normalize(join(root, pathname));
    if (!target.startsWith(root + sep) && target !== root) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    const info = await stat(target);
    if (!info.isFile()) throw new Error("not a file");
    const body = await readFile(target);
    res.writeHead(200, {
      "content-type": MIME[extname(target).toLowerCase()] ?? "application/octet-stream",
      "cache-control": "no-cache",
      ...CORS,
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8", ...CORS }).end("Not Found");
  }
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (req.method === "OPTIONS") {
    res.writeHead(204, CORS).end();
    return;
  }
  if (url.pathname.startsWith("/api/")) {
    await serveApi(req, res, url);
    return;
  }
  await serveStatic(req, res, url);
});

server.listen(port, host, () => {
  const shown = host === "0.0.0.0" || host === "::" ? "localhost" : host;
  console.log("金口诀演示：   http://" + shown + ":" + port + "/");
  console.log("JSON 接口：   http://" + shown + ":" + port + "/api/chart?at=2024-06-01%2014:30&difeng=午&lon=116.4");
  console.log("健康检查：   http://" + shown + ":" + port + "/api/health");
  if (host === "0.0.0.0" || host === "::") {
    console.log("警告：已监听所有网卡，同网段设备可访问；公网暴露请自行加防火墙与 HTTPS。");
  } else {
    console.log("仅本机可访问（" + host + "），其他设备与平台插件无法连接。");
  }
  console.log("按 Ctrl+C 停止");
});

server.on("error", (err) => {
  if (err && err.code === "EADDRINUSE") {
    console.error("端口 " + port + " 已被占用。换一个端口再试：");
    console.error("  node serve.mjs " + (port + 1));
    console.error("想看谁占了（Windows）：netstat -ano | findstr :" + port);
    process.exit(1);
  }
  throw err;
});
