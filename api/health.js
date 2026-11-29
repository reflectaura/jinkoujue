import { handleHealth } from "../src/api/handler.mjs";
import { VERSION } from "../src/index.mjs";

export default function handler(req, res) {
  const out = handleHealth(VERSION);
  res.statusCode = out.status;
  res.setHeader("content-type", out.contentType);
  res.setHeader("access-control-allow-origin", "*");
  res.end(out.body);
}