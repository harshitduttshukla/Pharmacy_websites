// PM2 process file for a VPS deployment (see docs/DEPLOYMENT.md).
//   npm ci && npm run build && npm run db:deploy
//   pm2 start ecosystem.config.cjs && pm2 save
// Both apps read the single root .env (NODE_ENV=production, real secrets, PUBLIC_BASE_URL=https://…).
module.exports = {
  apps: [
    {
      name: "pharmasetu-api",
      cwd: "./apps/api",
      script: "dist/server.js",
      instances: 1, // background reminders run in-process: keep a single instance
      exec_mode: "fork",
      max_memory_restart: "512M",
      env: { NODE_ENV: "production" },
      time: true,
    },
    {
      name: "pharmasetu-web",
      cwd: "./apps/web",
      script: "../../node_modules/next/dist/bin/next",
      args: "start -p 3000",
      instances: 1,
      exec_mode: "fork",
      max_memory_restart: "768M",
      env: { NODE_ENV: "production" },
      time: true,
    },
  ],
};
