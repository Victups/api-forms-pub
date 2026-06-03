/**
 * Só troca schema e migrations para produção (Supabase).
 * Depois rode: npx prisma generate  e  npm run dev
 * Para restaurar: node scripts/restore-dev-local.cjs
 */
const fs = require('fs');
const path = require('path');
const rootDir = path.join(__dirname, '..');
const prismaDir = path.join(rootDir, 'prisma');
const schemaPath = path.join(prismaDir, 'schema.prisma');
const schemaBackup = path.join(prismaDir, 'schema.prisma.bak');
const schemaPostgres = path.join(prismaDir, 'schema.postgresql.prisma');
const migrationsDir = path.join(prismaDir, 'migrations');
const migrationsPgDir = path.join(prismaDir, 'migrations_pg');
const migrationsBackupDir = path.join(prismaDir, 'migrations_sqlite_bak');

function rmDir(dir) {
  if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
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

if (!fs.existsSync(schemaPostgres) || !fs.existsSync(migrationsPgDir)) {
  console.error('prisma/schema.postgresql.prisma ou prisma/migrations_pg não encontrados.');
  process.exit(1);
}

fs.writeFileSync(schemaBackup, fs.readFileSync(schemaPath, 'utf8'));
fs.copyFileSync(schemaPostgres, schemaPath);
rmDir(migrationsBackupDir);
fs.renameSync(migrationsDir, migrationsBackupDir);
copyDir(migrationsPgDir, migrationsDir);

console.log('Schema e migrations trocados para produção (Supabase).');
console.log('Próximos passos:  npx prisma generate   e depois   npm run dev');
console.log('Para voltar ao dev:  node scripts/restore-dev-local.cjs');
console.log('');
console.log('Certifique-se de que .env tem DATABASE_URL e DIRECT_URL do Supabase.');
console.log('');
