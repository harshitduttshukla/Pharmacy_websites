// Starts the production builds of the API and web app (use PM2 in real deployments).
import { spawn } from "node:child_process";

const run = (args) =>
  spawn(process.platform === "win32" ? "npm.cmd" : "npm", args, { stdio: "inherit", env: process.env });

const children = [run(["run", "start", "-w", "@pharmasetu/api"]), run(["run", "start", "-w", "@pharmasetu/web"])];
const stop = () => {
  for (const c of children) c.kill("SIGTERM");
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
for (const c of children) c.on("exit", (code) => code && process.exit(code));
