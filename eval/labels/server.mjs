// Serves the flag labelling page (eval/labels/index.html) on this machine only.
// Node built-in modules only. Start with `npm run label`.
//
// GET  /              the page
// GET  /flags.json    the flags to label
// GET  /labels.json   the labels saved so far ({} before the first one)
// PUT  /labels.json   saves the page's labels, replacing the file
// GET  /prd.json      PRD.md sections 4 and 5, copied word for word from the file
// GET  /health        answers "ok" while the server runs

import { createServer } from "node:http";
import { readFile, writeFile, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const PAGE = join(HERE, "index.html");
// `npm run label` serves the original ten in this folder. `npm run label -- <set>` serves the
// flags.json and labels.json in eval/labels/<set>/ instead, such as after-fixes.
const SET = process.argv[2];
if (SET !== undefined && !/^[a-z0-9-]+$/.test(SET)) {
  console.error(`A label set is a folder name of lowercase letters, digits and hyphens, not "${SET}".`);
  process.exit(1);
}
const SET_DIR = SET ? join(HERE, SET) : HERE;
if (!existsSync(join(SET_DIR, "flags.json"))) {
  console.error(`No flags.json in ${SET_DIR}.`);
  process.exit(1);
}
const FLAGS = join(SET_DIR, "flags.json");
const LABELS = join(SET_DIR, "labels.json");
const PRD = join(ROOT, "PRD.md");
const HOST = "127.0.0.1";
const FIRST_PORT = 4317;
const MAX_BODY = 1024 * 1024;

let port = FIRST_PORT;

/** PRD.md from the "## 4." heading up to the "## 6." heading: sections 4 and 5, unchanged. */
async function prdSections() {
  const text = (await readFile(PRD, "utf8")).replace(/\r\n?/g, "\n");
  const start = text.search(/^## 4\. /m);
  const end = text.search(/^## 6\. /m);
  if (start === -1 || end === -1 || end < start) throw new Error("PRD.md sections 4 and 5 not found");
  return text.slice(start, end).trimEnd();
}

function send(res, status, type, body) {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy":
      "default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error("too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

// Writes go through a queue so two quick saves can never interleave.
let writing = Promise.resolve();
function saveLabels(json) {
  writing = writing.then(async () => {
    const tmp = `${LABELS}.tmp`;
    await writeFile(tmp, json, "utf8");
    await rename(tmp, LABELS);
  });
  return writing;
}

const server = createServer(async (req, res) => {
  // Only answer requests addressed to this machine (guards against DNS rebinding).
  const host = String(req.headers.host || "");
  if (host !== `${HOST}:${port}` && host !== `localhost:${port}`) {
    send(res, 403, "text/plain; charset=utf-8", "Forbidden");
    return;
  }
  const path = new URL(req.url || "/", `http://${host}`).pathname;
  try {
    if (req.method === "GET" && (path === "/" || path === "/index.html")) {
      send(res, 200, "text/html; charset=utf-8", await readFile(PAGE));
    } else if (req.method === "GET" && path === "/flags.json") {
      send(res, 200, "application/json; charset=utf-8", await readFile(FLAGS));
    } else if (req.method === "GET" && path === "/labels.json") {
      send(res, 200, "application/json; charset=utf-8", existsSync(LABELS) ? await readFile(LABELS) : "{}");
    } else if (req.method === "GET" && path === "/prd.json") {
      send(res, 200, "application/json; charset=utf-8", JSON.stringify({ markdown: await prdSections() }));
    } else if (req.method === "GET" && path === "/health") {
      send(res, 200, "text/plain; charset=utf-8", "ok");
    } else if (req.method === "PUT" && path === "/labels.json") {
      if (!String(req.headers["content-type"] || "").startsWith("application/json")) {
        send(res, 415, "text/plain; charset=utf-8", "Send JSON");
        return;
      }
      const body = await readBody(req);
      const parsed = JSON.parse(body);
      if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
      await saveLabels(JSON.stringify(parsed, null, 2) + "\n");
      send(res, 200, "application/json; charset=utf-8", JSON.stringify({ saved: true }));
    } else {
      send(res, 404, "text/plain; charset=utf-8", "Not found");
    }
  } catch (error) {
    send(res, 400, "text/plain; charset=utf-8", `Could not handle that request: ${error.message}`);
  }
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE" && port < FIRST_PORT + 50) {
    port += 1;
    server.listen(port, HOST);
  } else {
    console.error(error.message);
    process.exit(1);
  }
});

server.on("listening", () => {
  console.log(`Labelling page: http://${HOST}:${port}/`);
  console.log(`Labels are saved to ${LABELS}`);
  console.log("Press Ctrl+C to stop.");
});

server.listen(port, HOST);
