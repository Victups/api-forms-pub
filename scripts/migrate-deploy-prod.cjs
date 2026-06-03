/**
 * Roda migrações no Supabase (produção).
 * Usa schema PostgreSQL + migrations_pg e restaura ao final.
 * Requer no .env: DATABASE_URL e DIRECT_URL apontando para o Supabase.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const prismaDir = path.join(rootDir, 'prisma');
const schemaPath = path.join(prismaDir, 'schema.prisma');
const schemaBackup = path.join(prismaDir, 'schema.prisma.bak');
const schemaPostgres = path.join(prismaDir, 'schema.postgresql.prisma');
const migrationsDir = path.join(prismaDir, 'migrations');
const migrationsPgDir = path.join(prismaDir, 'migrations_pg');
const migrationsBackupDir = path.join(prismaDir, 'migrations_sqlite_bak');

if (!fs.existsSync(schemaPostgres)) {
  console.error('prisma/schema.postgresql.prisma não encontrado.');
  process.exit(1);
}
if (!fs.existsSync(migrationsPgDir)) {
  console.error('prisma/migrations_pg não encontrado.');
  process.exit(1);
}

const schemaBackupContent = fs.readFileSync(schemaPath, 'utf8');
fs.writeFileSync(schemaBackup, schemaBackupContent);
fs.copyFileSync(schemaPostgres, schemaPath);

function rmDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
  }
}
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name);
    const d = path.join(dest, e.name);
    if (e.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

rmDir(migrationsBackupDir);
fs.renameSync(migrationsDir, migrationsBackupDir);
copyDir(migrationsPgDir, migrationsDir);

try {
  execSync('npx prisma migrate deploy', { stdio: 'inherit', cwd: rootDir });
} finally {
  rmDir(migrationsDir);
  fs.renameSync(migrationsBackupDir, migrationsDir);
  fs.writeFileSync(schemaPath, schemaBackupContent);
  fs.unlinkSync(schemaBackup);
  execSync('npx prisma generate', { stdio: 'inherit', cwd: rootDir });
}

console.log('Migrações aplicadas no Supabase. Schema e migrations restaurados para SQLite.');
