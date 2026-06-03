/**
 * Build para deploy (Supabase): usa schema PostgreSQL e migrations_pg.
 * Não restaura — o resultado fica pronto para rodar em produção.
 * Use no CI (ex.: Vercel): npm run build:deploy
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.join(__dirname, '..');
const prismaDir = path.join(rootDir, 'prisma');
const schemaPath = path.join(prismaDir, 'schema.prisma');
const schemaPostgres = path.join(prismaDir, 'schema.postgresql.prisma');
const migrationsDir = path.join(prismaDir, 'migrations');
const migrationsPgDir = path.join(prismaDir, 'migrations_pg');

if (!fs.existsSync(schemaPostgres)) {
  console.error('prisma/schema.postgresql.prisma não encontrado.');
  process.exit(1);
}
if (!fs.existsSync(migrationsPgDir)) {
  console.error('prisma/migrations_pg não encontrado.');
  process.exit(1);
}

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

fs.copyFileSync(schemaPostgres, schemaPath);
rmDir(migrationsDir);
copyDir(migrationsPgDir, migrationsDir);

execSync('npx prisma generate', { stdio: 'inherit', cwd: rootDir });
execSync('npx tsc', { stdio: 'inherit', cwd: rootDir });

console.log('Build para deploy concluído (PostgreSQL/Supabase).');
