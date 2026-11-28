#!/usr/bin/env node
/**
 * 零依赖静态服务器 + JSON 接口，用于本地预览与给 AI 平台当工具调用。
 *
 *   node serve.mjs            # http://localhost:8080
 *   node serve.mjs 3000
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
import { castChart } from "./src/core/chart.mjs";
import { formatText } from "./src/core/format.mjs";

const root = resolve(fileURLToPath(new URL(".", import.meta.url)));
const port = Number(process.argv[2] ?? process.env.PORT ?? 8080);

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

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "GET, POST, OPTIONS",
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

/** 查询串 / JSON 体 → castChart 入参 */
function toInput(params) {
  const input = { at: params.at, difeng: params.difeng };
  if (!input.at) throw new Error("缺少 at（起课时间）");
  if (input.difeng === undefined || input.difeng === "") throw new Error("缺少 difeng（地分）");

  const lon = params.lon ?? params.longitude;
  if (lon !== undefined && lon !== "") input.longitude = Number(lon);
  if (params.tz !== undefined && params.tz !== "") input.tzOffset = Number(params.tz);
  if (params.mode) input.monthGeneralMode = String(params.mode);
  if (params.general) input.monthGeneral = String(params.general);
  if (params.daynight) {
    const v = String(params.daynight);
    input.dayNight = v === "day" || v === "night" ? v : "auto";
  }
  const num = params.number;
  if (num !== undefined && num !== "") input.difeng = Number(num);
  return input;
}

function handleChart(params, format) {
  const chart = castChart(toInput(params));
  if (format === "text") return chart;
  return chart;
}

async function serveApi(req, res, url) {
  const format = (url.searchParams.get("format") || "json").toLowerCase();

  if (url.pathname === "/api/health") {
    json(res, 200, { ok: true, service: "jinkoujue", version: "1.0.0" });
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

  try {
    const chart = handleChart(params, format);
    if (format === "text") {
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8", ...CORS });
      res.end(formatText(chart));
      return;
    }
    json(res, 200, { ok: true, chart, summary: formatText(chart) });
  } catch (err) {
    json(res, 400, { ok: false, error: err.message });
  }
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

server.listen(port, () => {
  console.log("金口诀演示：   http://localhost:" + port + "/");
  console.log("JSON 接口：   http://localhost:" + port + "/api/chart?at=2024-06-01%2014:30&difeng=午&lon=116.4");
  console.log("健康检查：   http://localhost:" + port + "/api/health");
  console.log("按 Ctrl+C 停止");
});
