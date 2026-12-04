import { cp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(here, "../public");
const output = path.join(here, "../www");
const configPath = path.join(here, "../capacitor.config.json");

if (!existsSync(source)) {
  throw new Error("Missing public directory.");
}

const appName = (process.env.APP_NAME || "App").trim() || "App";
const bundleId = (process.env.BUNDLE_ID || "com.example.app").trim() || "com.example.app";

const config = JSON.parse(await readFile(configPath, "utf8"));
config.appName = appName;
config.appId = bundleId;
await writeFile(configPath, JSON.stringify(config, null, 2) + "\n", "utf8");

const htmlPath = path.join(source, "index.html");
let html = await readFile(htmlPath, "utf8");
html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${appName.replace(/[&<>"]/g, "")}</title>`);
await writeFile(htmlPath, html, "utf8");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
console.log(`Web assets copied to www/ (app name: ${appName}, bundle ID: ${bundleId}).`);
