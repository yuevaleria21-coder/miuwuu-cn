#!/usr/bin/env node
/**
 * 一键切换 www.miuwuu.cn「公安备案审核纯净版 (audit)」与「完整个人名片版 (normal)」
 *
 * 用法：
 *   node switch-filing-mode.js audit
 *   node switch-filing-mode.js normal
 *   node switch-filing-mode.js normal --mps "粤公网安备4401xxxxxxxxxx号"
 */

const fs = require("fs");
const path = require("path");

const mode = (process.argv[2] || "").trim();
if (mode !== "audit" && mode !== "normal") {
  console.error('用法: node switch-filing-mode.js <audit|normal> [--mps "粤公网安备..."]');
  process.exit(1);
}

const mpsIdx = process.argv.indexOf("--mps");
const mpsBeian = mpsIdx !== -1 && process.argv[mpsIdx + 1] ? process.argv[mpsIdx + 1].trim() : "";

const root = __dirname;
const srcDir = path.join(root, "profiles", mode);
const files = ["index.html", "site-data.js", "llms.txt"];

for (const f of files) {
  const src = path.join(srcDir, f);
  if (!fs.existsSync(src)) {
    console.error("缺少配置文件:", src);
    process.exit(1);
  }
  let content = fs.readFileSync(src, "utf8");
  if (f === "site-data.js" && mpsBeian) {
    const code = mpsBeian.replace(/\D+/g, "");
    if (/mpsBeian:\s*"[^"]*"/.test(content)) {
      content = content
        .replace(/mpsBeian:\s*"[^"]*"/, `mpsBeian: ${JSON.stringify(mpsBeian)}`)
        .replace(/mpsCode:\s*"[^"]*"/, `mpsCode: ${JSON.stringify(code)}`);
    } else {
      content = content.replace(
        /icp:\s*"([^"]*)",/,
        `icp: "$1",\n    mpsBeian: ${JSON.stringify(mpsBeian)},\n    mpsCode: ${JSON.stringify(code)},`
      );
    }
  }
  fs.writeFileSync(path.join(root, f), content, "utf8");
}

console.log(`已切换至 [${mode}] 模式${mpsBeian ? `（已写入 ${mpsBeian}）` : ""}。`);
