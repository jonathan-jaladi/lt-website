const http = require("node:http");
const { execFile, spawn } = require("node:child_process");
const { readFile } = require("node:fs/promises");
const path = require("node:path");

const host = "127.0.0.1";
const port = Number(process.env.FIRMFLOW_DEMO_PORT || 4761);
const origin = `http://${host}:${port}`;
const open = process.argv.includes("--open");
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/sample.png", ["sample.png", "image/png"]],
  ["/brand.png", ["../assets/brand-mark.png", "image/png"]],
  ["/assets/brand-mark.png", ["../assets/brand-mark.png", "image/png"]],
  ["/inter.woff2", ["../assets/fonts/inter.woff2", "font/woff2"]],
]);
for (const name of ["site.js", "wave.js", "demo-billing.js", "demo-records.js", "demo-workspace.js", "demo-chat.js"]) {
  files.set(`/assets/${name}`, [`../assets/${name}`, "text/javascript; charset=utf-8"]);
}
files.set("/assets/site.css", ["../assets/site.css", "text/css; charset=utf-8"]);

function recognize(image) {
  return new Promise((resolve, reject) => {
    const process = spawn("powershell.exe", [
      "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass",
      "-File", path.join(__dirname, "ocr.ps1"),
    ], { windowsHide: true });
    const chunks = [];
    const errors = [];
    const timer = setTimeout(() => process.kill(), 20000);
    process.stdout.on("data", (chunk) => chunks.push(chunk));
    process.stderr.on("data", (chunk) => errors.push(chunk));
    process.stdin.on("error", reject);
    process.on("error", reject);
    process.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(Buffer.concat(chunks).toString("utf8").trim());
      else reject(new Error(Buffer.concat(errors).toString("utf8").trim() || "OCR timed out."));
    });
    process.stdin.end(image.toString("base64"));
  });
}

const server = http.createServer(async (request, response) => {
  response.setHeader("Content-Security-Policy", "default-src 'self'; object-src 'none'; frame-ancestors 'none'; img-src 'self' blob:; style-src 'self' 'unsafe-inline'");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "no-store");
  const file = files.get(request.url);
  if (request.method === "GET" && file) {
    try {
      const body = await readFile(path.join(__dirname, file[0]));
      response.writeHead(200, { "Content-Type": file[1] }).end(body);
    } catch {
      response.writeHead(404).end();
    }
    return;
  }
  if (request.method !== "POST" || request.url !== "/ocr") {
    response.writeHead(404).end();
    return;
  }
  if (request.headers.origin !== origin || request.headers["content-type"] !== "image/png") {
    response.writeHead(403).end();
    return;
  }
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  const limit = 8 * 1024 * 1024;
  const length = Number(request.headers["content-length"]);
  if (!length || length > limit) {
    response.writeHead(413).end(JSON.stringify({ error: "Choose a smaller image (up to 8 MB)." }));
    return;
  }
  try {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const text = await recognize(Buffer.concat(chunks));
    response.end(JSON.stringify({ text }));
  } catch (error) {
    console.error(error.message);
    response.writeHead(422).end(JSON.stringify({ error: "Windows OCR could not read this image. Try a clearer scan or paste the text to file it." }));
  }
});

function openBrowser() {
  execFile("rundll32.exe", ["url.dll,FileProtocolHandler", origin], { windowsHide: true }, (error) => {
    if (error) {
      console.error(`Open FirmFlow in your browser at ${origin}.`);
      process.exitCode = 1;
    }
  });
}

server.on("error", async (error) => {
  if (open && error.code === "EADDRINUSE") {
    try {
      const response = await fetch(origin, { signal: AbortSignal.timeout(2500), redirect: "error" });
      if (response.ok && (await response.text()).includes("<title>FirmFlow | Offline walkthrough</title>")) {
        openBrowser();
        return;
      }
    } catch {
      // Report the bind error below when the existing server cannot be reached.
    }
  }
  console.error(`FirmFlow could not start on ${origin} (${error.code}).`);
  process.exitCode = 1;
});

server.listen(port, host, () => {
  console.log(`FirmFlow offline demo: ${origin}\nKeep this window open during the demo. Press Ctrl+C to stop.`);
  if (open) openBrowser();
});
