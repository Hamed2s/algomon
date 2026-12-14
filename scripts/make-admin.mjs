// Gives the admin role to an account that has already signed in once.
// Usage: npm run admin:make -- someone@example.com     (or a mobile number as stored: +989xxxxxxxxx)
import pg from 'pg';

const who = process.argv[2];
if (!who) { console.error('give the email or the mobile number (+989xxxxxxxxx) of an existing account'); process.exit(1); }
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
const { rows } = await client.query(`update users set role = 'admin' where email = $1 or mobile = $1 returning id, display_name`, [who.toLowerCase()]);
await client.end();
if (!rows.length) { console.error('no account with that email or mobile; sign in with it once first'); process.exit(1); }
console.log('admin now:', rows[0].display_name || '(no display name yet)', '#' + rows[0].id);
