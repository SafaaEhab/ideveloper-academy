/**
 * Guarded cleanup for test-only credentials left by older QA runs.
 *
 * Dry run (default) prints exactly what would be deleted:
 *   npx tsx scripts/cleanup-qa-remediation-leftovers.mjs
 *
 * Apply (requires the explicit confirmation token):
 *   npx tsx scripts/cleanup-qa-remediation-leftovers.mjs --apply --confirm=DELETE-TEST-CREDENTIALS
 *
 * Scope is deliberately narrow:
 *   - only user_credentials rows whose email starts with "phase2-" or "qa-test"
 *   - only when no users row owns that email (orphan)
 *   - never touches users, students, leads, payments, waitlist rows or templates
 *   - never prints password hashes or salts
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const apply = process.argv.includes("--apply");
const confirmArg = process.argv.find(arg => arg.startsWith("--confirm="));
const confirmation = confirmArg?.slice("--confirm=".length) ?? "";
const REQUIRED = "DELETE-TEST-CREDENTIALS";

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const [orphans] = await connection.query(
  `SELECT c.id, c.email, c.createdAt
     FROM user_credentials c
     LEFT JOIN users u ON u.email = c.email
    WHERE u.id IS NULL
      AND (c.email LIKE 'phase2-%@example.com' OR c.email LIKE 'qa-test%')
    ORDER BY c.createdAt, c.email`,
);

const [qaWaitlist] = await connection.query(
  `SELECT id, course, name, phone, status, createdAt
     FROM academy_course_waiting_list
    WHERE name LIKE 'QA TEST%' OR phone = '010000000097'
    ORDER BY id`,
);

const [qaTemplates] = await connection.query(
  `SELECT id, name, active, updatedAt
     FROM academy_message_templates
    WHERE name LIKE 'QA TEST%'
    ORDER BY id`,
);

console.log(
  JSON.stringify(
    {
      mode: apply ? "apply" : "dry-run",
      orphanCredentials: orphans,
      qaWaitlistRows: qaWaitlist,
      qaTemplates,
      note:
        "Waitlist rows must be removed from the admin screen (exact-name confirmation); templates are left for an approved UI/DB cleanup.",
    },
    null,
    2,
  ),
);

if (!apply) {
  console.log("\nNo rows were changed. Re-run with --apply --confirm=DELETE-TEST-CREDENTIALS after approval.");
} else if (confirmation !== REQUIRED) {
  console.error(`Refusing to delete: pass --confirm=${REQUIRED}`);
  process.exitCode = 2;
} else if (orphans.length > 0) {
  const ids = orphans.map(row => Number(row.id));
  const marks = ids.map(() => "?").join(",");
  const [result] = await connection.query(
    `DELETE FROM user_credentials WHERE id IN (${marks})`,
    ids,
  );
  console.log(`Deleted ${result.affectedRows} orphan test credential(s).`);
} else {
  console.log("Nothing to delete.");
}

await connection.end();
