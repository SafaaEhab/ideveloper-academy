/**
 * Read-only counts for the instructor identity migration.
 * Prints no names, emails or hashes.
 *
 *   npx tsx scripts/check-production-identity-counts.mjs
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const [profiles] = await connection.query("SELECT COUNT(*) n FROM academy_instructors");
const [roles] = await connection.query("SELECT COUNT(*) n FROM users WHERE role = 'instructor'");
const [withoutProfile] = await connection.query(
  `SELECT COUNT(*) n
     FROM users u
     LEFT JOIN academy_instructors i ON i.userId = u.id
    WHERE u.role = 'instructor' AND i.id IS NULL`,
);
console.log(
  JSON.stringify({
    instructorProfiles: profiles[0].n,
    instructorRoleUsers: roles[0].n,
    instructorRoleWithoutProfile: withoutProfile[0].n,
  }),
);
await connection.end();
