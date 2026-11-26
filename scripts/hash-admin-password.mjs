import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];

if (!password || password.length < 11) {
  console.error(
    'Usage: npm run admin:hash -- "a password of at least 11 characters"'
  );
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");

console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt}$${hash}`.replaceAll("$", "\\$"));
