/**
 * Restaura schema e migrations para desenvolvimento (SQLite).
 */
const fs = require('fs');
const path = require('path');
const prismaDir = path.join(__dirname, '..', 'prisma');
const schemaPath = path.join(prismaDir, 'schema.prisma');
const schemaBackup = path.join(prismaDir, 'schema.prisma.bak');
const migrationsDir = path.join(prismaDir, 'migrations');
const migrationsBackupDir = path.join(prismaDir, 'migrations_sqlite_bak');

function rmDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
}

if (fs.existsSync(schemaBackup)) {
  fs.copyFileSync(schemaBackup, schemaPath);
  fs.unlinkSync(schemaBackup);
}
if (fs.existsSync(migrationsBackupDir)) {
  rmDir(migrationsDir);
  fs.renameSync(migrationsBackupDir, migrationsDir);
}

console.log('Schema e migrations restaurados para desenvolvimento (SQLite).');
console.log('Rode:  npx prisma generate   e   copy .env.development .env   para dev.');
