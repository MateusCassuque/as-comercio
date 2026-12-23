# AS – Comércio Geral e Prestação de Serviços

Site institucional e painel de gestão (CRM) da AS, na Restinga, Lobito.

- Next.js 15.4.10 (App Router), React 18, TypeScript, Tailwind, framer-motion
- Prisma 6 + PostgreSQL
- three.js (globo 3D), recharts (gráficos), jsPDF (faturas)

## Começar

```bash
cp .env.example .env     # preencha DATABASE_URL, AUTH_SECRET e ADMIN_*
npm install
bash scripts/prisma-deploy.sh   # aplica migrações e cria o administrador
npm run dev
```

Site em `http://localhost:3000` e painel em `/admin`.

## Site público

Início, Sobre Nós, Serviços (4 páginas de detalhe), Perguntas Frequentes e
Contactos (mapa do Google Maps, formulário e WhatsApp). Efeitos 3D: globo
interativo no Lobito, cartões com inclinação, logótipo em 3D, faixa animada e
chão em perspetiva.

## Painel de gestão (/admin)

- **Dashboard**: visão geral do negócio (faturado, recebido, por receber,
  clientes, processos, leads) com variação face ao período anterior, alertas
  (processos sem responsável ou parados, prazos, faturas em atraso), carga por
  responsável, melhores clientes, antiguidade das dívidas e serviços vendidos.
- **Clientes**: empresa, contactos, NIF, morada, histórico de processos e faturas.
- **Processos**: venda, encomenda, fornecimento a empresa, prestação de serviço
  ou outro; fases, prioridade, valor, prazo e local de entrega/execução.
- **Atribuição**: o administrador atribui cada processo a um agente. O agente
  vê os atribuídos a ele ou criados por ele; a Consulta vê só os atribuídos.
- **Faturas**: numeração sequencial, parcelas por processo e PDF com o logótipo da AS.
- **Financeiro**, **Leads** (formulário do site), **Utilizadores**, **Definições**.

## O que deve rever

| O quê                                     | Onde                                                  |
| ----------------------------------------- | ----------------------------------------------------- |
| Serviços, FAQ, missão, visão e valores    | `src/lib/content.ts`                                  |
| WhatsApp, e-mail, telefone, redes sociais | `src/lib/site.ts`                                     |
| NIF que aparece nas faturas               | `src/lib/empresa.ts`                                  |
| Tipos de processo (Venda, Encomenda, …)   | `prisma/schema.prisma` e `src/lib/processo-labels.ts` |
| Cidades do globo (só contexto visual)     | `src/lib/data.ts`                                     |

Os textos de serviços foram escritos de forma genérica a partir do nome da
empresa; ajuste-os à atividade real. Vídeo e depoimentos de clientes ficam
vazios até existirem conteúdos reais.

## Variáveis de ambiente

`DATABASE_URL`, `AUTH_SECRET`, `ADMIN_NOME`, `ADMIN_EMAIL`, `ADMIN_SENHA`,
`NEXT_PUBLIC_SITE_URL` e, opcionalmente, `RESEND_API_KEY` e `MAIL_FROM`
(e-mail de recuperação de palavra-passe).
