/**
 * 接口层通用逻辑：本地 serve.mjs 与 Vercel 无服务器函数共用同一份参数校验与返回格式。
 * 纯函数（不 import node:http），返回 { status, contentType, body }，方便任意运行时复用。
 */
import { castChart } from "../core/chart.mjs";
import { formatText } from "../core/format.mjs";

export const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "content-type",
  "access-control-allow-methods": "GET, POST, OPTIONS",
};

export function jsonResult(status, payload) {
  return { status, contentType: "application/json; charset=utf-8", body: JSON.stringify(payload) };
}

export function textResult(status, body) {
  return { status, contentType: "text/plain; charset=utf-8", body };
}

/** 查询串 / JSON 体 → castChart 入参 */
export function toInput(params = {}) {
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

export function handleHealth(version) {
  return jsonResult(200, { ok: true, service: "jinkoujue", version });
}

/** @param {{method?:string, params?:Record<string,unknown>, format?:string}} req */
export function handleChartRequest(req = {}) {
  const method = String(req.method || "GET").toUpperCase();
  const params = req.params || {};
  const format = String(req.format || "json").toLowerCase();
  if (method !== "GET" && method !== "POST") {
    return jsonResult(405, { ok: false, error: "只支持 GET / POST" });
  }
  try {
    const chart = castChart(toInput(params));
    if (format === "text") return textResult(200, formatText(chart));
    return jsonResult(200, { ok: true, chart, summary: formatText(chart) });
  } catch (err) {
    return jsonResult(400, { ok: false, error: err && err.message ? err.message : String(err) });
  }
}