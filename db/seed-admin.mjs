import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
if (!password || password.length < 8) {
  console.error("Usage: node db/seed-admin.mjs <password-min-8-chars>");
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const derived = scryptSync(password, salt, 64).toString("hex");
const sessionSecret = randomBytes(32).toString("hex");

console.log("\nAdd these values to your .env.local or Vercel Environment Variables:\n");
console.log(`ADMIN_EMAIL=kasunsameera39@gmail.com`);
console.log(`ADMIN_PASSWORD_HASH=${salt}:${derived}`);
console.log(`SESSION_SECRET=${sessionSecret}\n`);
