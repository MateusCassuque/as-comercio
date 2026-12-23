#!/usr/bin/env bash
set -e

echo "🔹 Prisma: migrate deploy"
npx prisma migrate deploy

echo "🔹 Prisma: generate client"
npx prisma generate

echo "✅ Prisma pronto"

# Cria/atualiza o administrador apenas se as variáveis estiverem definidas.
if [ -n "$ADMIN_NOME" ] && [ -n "$ADMIN_EMAIL" ] && [ -n "$ADMIN_SENHA" ]; then
  npm run admin:create
else
  echo "ℹ️  ADMIN_NOME/ADMIN_EMAIL/ADMIN_SENHA não definidos: administrador não criado."
fi
