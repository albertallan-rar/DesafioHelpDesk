# HelpDesk Web

Interface web responsiva do sistema HelpDesk para administradores, técnicos e
clientes.

## Tecnologias

- React
- TypeScript
- Vite
- Tailwind CSS
- TanStack Query
- React Router
- Axios
- Zod

## Pré-requisitos

- Node.js 20 ou superior
- pnpm
- API do HelpDesk configurada e em execução

Para instalar o pnpm:

```bash
npm install -g pnpm
```

## Configuração

1. Entre na pasta do frontend:

```bash
cd frontend/HelpDesk
```

2. Instale as dependências:

```bash
pnpm install
```

3. Crie o arquivo `.env` a partir do exemplo:

```powershell
Copy-Item .env.example .env
```

No Linux ou macOS:

```bash
cp .env.example .env
```

4. Informe a URL da API no `.env`:

```env
VITE_API_URL=http://localhost:5789
```

## Executando

Antes de iniciar o frontend, confirme que o backend está rodando na porta
configurada em `VITE_API_URL`.

Inicie o servidor de desenvolvimento:

```bash
pnpm dev
```

Abra no navegador:

```text
http://localhost:5173
```

## Perfis do sistema

### Administrador

- Acompanha todos os chamados.
- Cadastra e gerencia técnicos.
- Cadastra e gerencia clientes.
- Cadastra, edita e ativa ou desativa serviços.

### Técnico

- Visualiza todos os chamados que ainda estão abertos.
- Inicia um chamado e passa a ser o técnico responsável.
- Encerra atendimentos.
- Adiciona serviços e valores extras ao chamado.
- Consulta os próprios horários de disponibilidade.

### Cliente

- Cria uma conta pelo formulário público.
- Abre chamados selecionando um serviço.
- Acompanha seus chamados e respectivos valores.
- Atualiza os próprios dados e senha.

## Build

Gere a versão de produção:

```bash
pnpm build
```

Teste localmente a versão gerada:

```bash
pnpm preview
```

## Qualidade

Execute o ESLint:

```bash
pnpm lint
```

Execute apenas a verificação do TypeScript:

```bash
pnpm exec tsc -b --pretty false
```

## Comandos úteis

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Inicia o frontend em desenvolvimento |
| `pnpm build` | Valida o TypeScript e gera o build |
| `pnpm preview` | Executa uma prévia do build |
| `pnpm lint` | Executa o ESLint |
