// Runs the API and the web app together in development, prefixing their output.
import { spawn } from "node:child_process";

const procs = [
  { name: "api", color: "\x1b[36m", args: ["run", "dev", "-w", "@pharmasetu/api"] },
  { name: "web", color: "\x1b[35m", args: ["run", "dev", "-w", "@pharmasetu/web"] },
];

const children = procs.map(({ name, color, args }) => {
  const child = spawn(process.platform === "win32" ? "npm.cmd" : "npm", args, {
    stdio: ["ignore", "pipe", "pipe"],
    env: process.env,
  });
  const prefix = `${color}[${name}]\x1b[0m `;
  const pipe = (stream, out) =>
    stream.on("data", (buf) => {
      for (const line of buf.toString().split(/\r?\n/)) if (line) out.write(prefix + line + "\n");
    });
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    console.log(`${prefix}exited with code ${code}`);
    shutdown(code ?? 0);
  });
  return child;
});

let stopping = false;
function shutdown(code) {
  if (stopping) return;
  stopping = true;
  for (const c of children) if (!c.killed) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 500);
}
process.on("SIGINT", () => shutdown(0));
process.on("SIGTERM", () => shutdown(0));
