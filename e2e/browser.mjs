// A small Chrome driver for the end-to-end tests: opens a page at a given width in the installed Chrome and runs JavaScript in it.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** The site under test. */
export const SITE = process.env.E2E_URL ?? "http://localhost:3000";

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

/** Starts headless Chrome and returns `open(url, options)` and `close()`. */
export async function launch() {
  const profile = mkdtempSync(join(tmpdir(), "e2e-chrome-"));
  // A tab behind another one gets its timers once a second unless throttling is off.
  const chrome = spawn(CHROME, ["--headless=new", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
  // Chrome takes a free port and writes it to its profile, so test files running side by side never share a browser.
  const port = await waitFor(async () => readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0]);
  // A test file that is stopped early still takes its Chrome with it.
  process.once("exit", () => chrome.kill());
  for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => process.exit(1));

  async function open(url, { width = 390, reducedMotion = false } = {}) {
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
    const page = await connect(target.webSocketDebuggerUrl);
    await page.send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
    await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reducedMotion ? "reduce" : "no-preference" }] });
    await page.send("Page.enable");
    const loaded = page.once("Page.loadEventFired");
    const { errorText } = await page.send("Page.navigate", { url });
    if (errorText) throw new Error(`${url}: ${errorText}`);
    await loaded;
    return {
      /** Runs `fn` in the page and returns its result. */
      run: async (fn) => {
        const { result, exceptionDetails } = await page.send("Runtime.evaluate", { expression: `(${fn})()`, returnByValue: true, awaitPromise: true });
        if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
        return result.value;
      },
      close: () => page.close(),
    };
  }

  async function close() {
    const exited = new Promise((resolve) => chrome.once("exit", resolve));
    chrome.kill();
    await exited;
    try {
      rmSync(profile, { recursive: true, force: true });
    } catch {
      // Chrome's helper processes can still be writing; the system clears its temp folder later.
    }
  }

  return { open, close };
}

/** A DevTools connection: `send` a command and wait for its reply, or wait `once` for an event. */
async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((resolve, reject) => ((socket.onopen = resolve), (socket.onerror = reject)));
  const waiting = new Map();
  let id = 0;
  socket.onclose = () => waiting.forEach(({ reject }) => reject(new Error("Chrome closed the page")));
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const key = message.id ?? message.method;
    waiting.get(key)?.resolve(message.result ?? message.params);
    waiting.delete(key);
  };
  const reply = (key) => new Promise((resolve, reject) => waiting.set(key, { resolve, reject }));
  return {
    send: (method, params = {}) => {
      socket.send(JSON.stringify({ id: ++id, method, params }));
      return reply(id);
    },
    once: (event) => reply(event),
    close: () => socket.close(),
  };
}

async function waitFor(check, tries = 40) {
  for (let i = 0; i < tries; i++) {
    const found = await check().catch(() => false);
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Chrome did not start");
}
