import { spawnSync } from "node:child_process";

const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://build:build@127.0.0.1:5432/zeecity_build",
  DIRECT_URL: process.env.DIRECT_URL || process.env.DATABASE_URL || "postgresql://build:build@127.0.0.1:5432/zeecity_build",
};

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(command, ["prisma", "generate"], {
  stdio: "inherit",
  env,
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
