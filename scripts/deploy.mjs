import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const envPath = path.join(root, ".env.deploy");

if (fs.existsSync(envPath)) {
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split("\n")) {
    const match = /^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/.exec(line);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
    }
  }
}

const token = process.env.CLOUDFLARE_API_TOKEN;
const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

if (!token || !accountId) {
  console.error("缺少 Cloudflare 部署密钥。");
  console.error("请先创建 .env.deploy 文件（可复制 .env.deploy.example），填入：");
  console.error("  CLOUDFLARE_API_TOKEN=你的API令牌");
  console.error("  CLOUDFLARE_ACCOUNT_ID=你的Account ID");
  process.exit(1);
}

console.log("1/3 开始构建…");
execSync("pnpm run build", { cwd: root, stdio: "inherit" });

const wranglerConfigPath = path.join(root, "dist/server/wrangler.json");
const wranglerConfig = JSON.parse(fs.readFileSync(wranglerConfigPath, "utf8"));
wranglerConfig.name = "wander-notes";
fs.writeFileSync(wranglerConfigPath, JSON.stringify(wranglerConfig, null, 2));

console.log("2/3 开始部署到 Cloudflare Workers…");
execSync("pnpm exec wrangler deploy -c dist/server/wrangler.json", {
  cwd: root,
  stdio: "inherit",
  env: process.env,
});

console.log("3/3 部署完成。");
