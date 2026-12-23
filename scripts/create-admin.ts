// Cria (ou atualiza) um utilizador ADMIN.
//
// Uso:
//   npm run admin:create -- "Nome Completo" email@exemplo.com SenhaForte123
//
// Também aceita as variáveis ADMIN_NOME, ADMIN_EMAIL e ADMIN_SENHA.
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const [argNome, argEmail, argSenha] = process.argv.slice(2);
  const nome = argNome ?? process.env.ADMIN_NOME;
  const email = (argEmail ?? process.env.ADMIN_EMAIL)?.toLowerCase();
  const senha = argSenha ?? process.env.ADMIN_SENHA;

  if (!nome || !email || !senha) {
    console.error('Uso: npm run admin:create -- "Nome" email senha');
    process.exit(1);
  }
  if (senha.length < 8) {
    console.error("A senha deve ter pelo menos 8 caracteres.");
    process.exit(1);
  }

  const senhaHash = await bcrypt.hash(senha, 12);
  const user = await db.user.upsert({
    where: { email },
    update: { nome, senhaHash, role: "ADMIN", ativo: true },
    create: { nome, email, senhaHash, role: "ADMIN" },
  });

  console.log(`Admin pronto: ${user.nome} <${user.email}>`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
