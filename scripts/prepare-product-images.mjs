import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const archive = resolve("Zeecity image.zip");
const output = resolve("public/products");

if (!existsSync(archive)) {
  throw new Error("Zeecity image.zip is missing. The supplied product images cannot be prepared.");
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
execFileSync("unzip", ["-o", "-j", archive, "-d", output], { stdio: "inherit" });
console.log("Prepared Zeecity product images in public/products.");
