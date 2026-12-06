/**
 * READ-ONLY inspection of the leftovers named in
 * reports/QA_TEST_2026-11-18.md. Prints names, phones, emails and counts only;
 * never prints password hashes or salts. It deletes nothing.
 *
 *   npx tsx scripts/inspect-qa-remediation-leftovers.mjs
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const connection = await mysql.createConnection(process.env.DATABASE_URL);

const [waitlist] = await connection.query(
  `SELECT id, course, name, phone, email, status, createdAt
     FROM academy_course_waiting_list
    WHERE name LIKE 'QA TEST%' OR phone = '010000000097'
    ORDER BY id`,
);

const [templates] = await connection.query(
  `SELECT id, name, category, active, createdAt, updatedAt
     FROM academy_message_templates
    WHERE name LIKE 'QA TEST%'
    ORDER BY id`,
);

const [credentials] = await connection.query(
  `SELECT email, createdAt, updatedAt
     FROM user_credentials
    WHERE email LIKE 'qa-test%' OR email LIKE 'phase2-%'
    ORDER BY email`,
);

const [users] = await connection.query(
  `SELECT id, email, role, createdAt,
          CASE WHEN openId LIKE 'retired:%' THEN 'retired' ELSE 'active' END AS identity
     FROM users
    WHERE email LIKE 'qa-test%' OR email LIKE 'phase2-%'
    ORDER BY id`,
);

const [orphanCounts] = await connection.query(
  `SELECT SUBSTRING_INDEX(c.email, '@', -1) AS domain, COUNT(*) AS n
     FROM user_credentials c
     LEFT JOIN users u ON u.email = c.email
    WHERE u.id IS NULL
    GROUP BY domain
    ORDER BY n DESC`,
);

console.log(
  JSON.stringify(
    {
      waitlist,
      templates,
      credentials,
      users,
      orphanCredentialDomains: orphanCounts,
    },
    null,
    2,
  ),
);

await connection.end();
