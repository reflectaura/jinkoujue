import { handleChartRequest } from "../src/api/handler.mjs";

/** Vercel 无服务器函数：GET /api/chart?... 与 POST /api/chart（JSON 体） */
export default function handler(req, res) {
  const q = req.query || {};
  const params = {};
  for (const k of Object.keys(q)) params[k] = Array.isArray(q[k]) ? q[k][0] : q[k];

  if (req.body && typeof req.body === "object") {
    Object.assign(params, req.body);
  } else if (typeof req.body === "string" && req.body.trim()) {
    try {
      Object.assign(params, JSON.parse(req.body));
    } catch (e) {
      res.statusCode = 400;
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.setHeader("access-control-allow-origin", "*");
      res.end(JSON.stringify({ ok: false, error: "请求体不是合法 JSON" }));
      return;
    }
  }

  const out = handleChartRequest({ method: req.method, params, format: q.format });
  res.statusCode = out.status;
  res.setHeader("content-type", out.contentType);
  res.setHeader("access-control-allow-origin", "*");
  res.end(out.body);
}