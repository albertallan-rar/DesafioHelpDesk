# HelpDesk API

API do sistema HelpDesk, responsável por autenticação, usuários, técnicos,
clientes, serviços e chamados.

## Tecnologias

- Node.js
- TypeScript
- Express
- PostgreSQL
- Prisma ORM
- JWT
- Zod

## Pré-requisitos

- Node.js 20 ou superior
- pnpm
- PostgreSQL em execução

Para instalar o pnpm:

```bash
npm install -g pnpm
```

## Configuração

1. Entre na pasta do backend:

```bash
cd backend
```

2. Instale as dependências:

```bash
pnpm install
```

3. Crie um banco PostgreSQL chamado `helpdesk`.

4. Crie o arquivo `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

5. Configure o `.env`:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/helpdesk"
PORT=5789
FRONTEND_URL="http://localhost:5173"
JWT_SECRET="adicione-uma-chave-segura-e-longa"
JWT_REFRESH_SECRET="adicione-outra-chave-segura-e-longa"
```

Use valores diferentes e difíceis de adivinhar para as chaves JWT.

## Banco de dados

Gere o Prisma Client:

```bash
pnpm generate
```

Aplique as migrations existentes:

```bash
pnpm exec prisma migrate deploy
```

Para criar uma migration durante o desenvolvimento:

```bash
pnpm migrate
```

Para abrir o Prisma Studio:

```bash
pnpm studio
```

## Executando

Inicie o servidor em modo de desenvolvimento:

```bash
pnpm dev
```

A API ficará disponível em:

```text
http://localhost:5789
```

## Primeiro administrador

O cadastro público sempre cria um usuário com a role `USER`.

Para configurar o primeiro administrador:

1. Execute backend e frontend.
2. Cadastre uma conta pela tela de login.
3. No PostgreSQL, altere a role dessa conta:

```sql
UPDATE users
SET role = 'ADMIN'
WHERE email = 'admin@exemplo.com';
```

4. Saia e entre novamente no sistema.

Depois disso, o administrador poderá cadastrar técnicos, clientes e serviços
pela interface.

## Regras dos chamados

- Clientes criam e acompanham os próprios chamados.
- Chamados abertos ficam disponíveis para todos os técnicos.
- O primeiro técnico que iniciar um chamado passa a ser o responsável.
- Chamados em atendimento ou encerrados aparecem apenas para o técnico
  responsável.
- Administradores podem acompanhar todos os chamados.

## Comandos úteis

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Inicia a API com recarregamento automático |
| `pnpm generate` | Gera o Prisma Client |
| `pnpm migrate` | Cria e aplica migrations de desenvolvimento |
| `pnpm exec prisma migrate deploy` | Aplica migrations existentes |
| `pnpm studio` | Abre o Prisma Studio |
