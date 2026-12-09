import { spawnSync } from "node:child_process";

if (process.env.ZEECITY_SKIP_CATALOGUE_SEED === "true") {
  console.log("Skipping uploaded product catalogue seed by explicit configuration.");
  process.exit(0);
}

if (!process.env.DATABASE_URL) {
  console.log("DATABASE_URL is not configured; skipping automatic product catalogue seed.");
  process.exit(0);
}

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const result = spawnSync(command, ["tsx", "prisma/seed-uploaded-images.ts"], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) throw result.error;
process.exit(result.status ?? 1);
