/**
 * Roda o servidor em modo dev apontando para produção (Supabase).
 * Usa schema PostgreSQL e migrations_pg. Ao sair (Ctrl+C), restaura SQLite.
 * Requer .env com DATABASE_URL e DIRECT_URL do Supabase.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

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

function restore() {
  try {
    if (fs.existsSync(schemaBackup)) {
      fs.copyFileSync(schemaBackup, schemaPath);
      fs.unlinkSync(schemaBackup);
    }
    if (fs.existsSync(migrationsBackupDir)) {
      rmDir(migrationsDir);
      fs.renameSync(migrationsBackupDir, migrationsDir);
    }
    console.log('\nSchema e migrations restaurados para SQLite.');
  } catch (e) {
    console.error('Erro ao restaurar:', e.message);
  }
}

if (!fs.existsSync(schemaPostgres) || !fs.existsSync(migrationsPgDir)) {
  console.error('prisma/schema.postgresql.prisma ou prisma/migrations_pg não encontrados.');
  process.exit(1);
}

const schemaBackupContent = fs.readFileSync(schemaPath, 'utf8');
fs.writeFileSync(schemaBackup, schemaBackupContent);
fs.copyFileSync(schemaPostgres, schemaPath);

rmDir(migrationsBackupDir);
fs.renameSync(migrationsDir, migrationsBackupDir);
copyDir(migrationsPgDir, migrationsDir);

const { execSync } = require('child_process');
try {
  execSync('npx prisma generate', { stdio: 'inherit', cwd: rootDir });
} catch (e) {
  console.error('Se der EPERM, feche outros terminais/IDE que usem o projeto e tente de novo.');
  restore();
  process.exit(1);
}
console.log('Conectando ao Supabase (produção). Pressione Ctrl+C para voltar ao SQLite.\n');
const dev = spawn('npx', ['tsx', 'watch', 'src/server.ts'], { stdio: 'inherit', cwd: rootDir, shell: true });
dev.on('close', (code) => {
  restore();
  process.exit(code || 0);
});

process.on('SIGINT', () => {
  restore();
  process.exit(0);
});
