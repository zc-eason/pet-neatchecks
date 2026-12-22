#!/usr/bin/env node
/**
 * Submit all PetCheck URLs to IndexNow (Bing, Yandex, Seznam, Naver, etc.).
 * Usage:
 *   node scripts/submit-indexnow.mjs
 *   node scripts/submit-indexnow.mjs --dry-run
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import tls from "node:tls";

const HOST = "pet.neatchecks.com";
const INDEXNOW_KEY = "7e3c9b1a5d4f8026c1e9a4b7d2f05381";
const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
const LOCAL_SITEMAP = path.join(process.cwd(), "out", "sitemap.xml");
const DRY_RUN = process.argv.includes("--dry-run");

function extractUrls(xml) {
  const urls = [];
  const regex = /<loc>(.*?)<\/loc>/g;
  let match;
  while ((match = regex.exec(xml)) !== null) {
    urls.push(match[1].trim());
  }
  return Array.from(new Set(urls));
}

function postJsonViaOptionalProxy(targetUrl, payload) {
  const body = JSON.stringify(payload);
  const proxyUrl = process.env.HTTPS_PROXY || process.env.HTTP_PROXY || "";

  if (!proxyUrl) {
    return new Promise((resolve, reject) => {
      const req = https.request(
        targetUrl,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Length": Buffer.byteLength(body),
            Connection: "close",
          },
        },
        (res) => {
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => resolve({ status: res.statusCode, body: data }));
        }
      );
      req.on("error", reject);
      req.write(body);
      req.end();
    });
  }

  return new Promise((resolve, reject) => {
    const p = new URL(proxyUrl);
    const t = new URL(targetUrl);
    const connectReq = http.request({
      host: p.hostname,
      port: Number(p.port || 80),
      method: "CONNECT",
      path: `${t.hostname}:${t.port || 443}`,
    });

    connectReq.on("connect", (res, socket) => {
      if (res.statusCode !== 200) {
        socket.destroy();
        reject(new Error(`Proxy CONNECT failed: ${res.statusCode}`));
        return;
      }
      const tlsSocket = tls.connect({
        socket,
        servername: t.hostname,
      });
      const req = https.request(
        {
          host: t.hostname,
          port: t.port || 443,
          path: t.pathname + t.search,
          method: "POST",
          createConnection: () => tlsSocket,
          headers: {
            Host: t.hostname,
            Connection: "close",
            "Content-Type": "application/json; charset=utf-8",
            "Content-Length": Buffer.byteLength(body),
          },
        },
        (apiRes) => {
          let data = "";
          apiRes.on("data", (chunk) => (data += chunk));
          apiRes.on("end", () => {
            tlsSocket.destroy();
            resolve({ status: apiRes.statusCode, body: data });
          });
        }
      );
      req.on("error", reject);
      req.write(body);
      req.end();
    });

    connectReq.on("error", reject);
    connectReq.end();
  });
}

async function main() {
  if (!fs.existsSync(LOCAL_SITEMAP)) {
    console.error(`Missing ${LOCAL_SITEMAP}. Run "npm run build" first.`);
    process.exit(1);
  }
  const xml = fs.readFileSync(LOCAL_SITEMAP, "utf-8");
  const urlList = extractUrls(xml);
  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  console.log(`Prepared IndexNow payload: ${urlList.length} URLs for ${HOST}`);
  if (DRY_RUN) {
    console.log("Dry run enabled; sample URLs:", urlList.slice(0, 5));
    return;
  }

  const result = await postJsonViaOptionalProxy(
    "https://api.indexnow.org/indexnow",
    payload
  );
  console.log(`IndexNow response: HTTP ${result.status}`);
  if (result.body) console.log(result.body);
  if (result.status !== 200 && result.status !== 202) process.exit(1);
}

main().catch((err) => {
  console.error("IndexNow submission failed:", err.message || err);
  process.exit(1);
});
