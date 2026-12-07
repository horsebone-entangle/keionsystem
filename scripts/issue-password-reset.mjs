import fs from 'node:fs';
import path from 'node:path';
import { postgresPool, closePostgresPool } from '../server/postgres.mjs';
import { postgresDatabase } from '../server/postgres-database.mjs';
import { randomToken, digest } from '../server/crypto.mjs';

// Site-owner recovery requires the private database credential, not a member login.
try {
  const id=process.argv[2];
  if(!/^[A-Za-z0-9_-]{1,64}$/.test(id||''))throw new Error('INVALID_STUDENT_ID');
  const db=postgresDatabase(postgresPool());
  if(!await db.one('SELECT student_id FROM members WHERE student_id=?',id))throw new Error('MEMBER_NOT_FOUND');
  const code=randomToken(),expiresAt=Date.now()+1800000;
  const file=path.resolve('.local','password-reset-'+crypto.randomUUID()+'.txt');
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,`Student ID: ${id}\nReset code: ${code}\nExpires: ${new Date(expiresAt).toISOString()}\n`,{flag:'wx',mode:0o600});
  await db.run('INSERT INTO password_resets(student_id,token_hash,expires_at) VALUES(?,?,?) ON CONFLICT(student_id) DO UPDATE SET token_hash=excluded.token_hash,expires_at=excluded.expires_at',id,await digest(code),expiresAt);
  console.log('Recovery code saved to:',file);
  console.log('Use within 30 minutes, deliver privately, then delete the local file.');
} catch {
  console.error('Recovery code issuance failed. Check the student ID, database configuration and migration.');
  process.exitCode=1;
} finally { await closePostgresPool(); }
