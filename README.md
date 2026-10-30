# TaskFlow

Aplicação de gerenciamento de tarefas desenvolvida com Next.js, React, TypeScript e MySQL.

## Funcionalidades

- Cadastro e login de usuários
- Criação, edição e exclusão de tarefas
- Tarefas separadas por usuário
- Status, prioridades, categorias e prazos
- Filtros e dashboard de tarefas
- Tema claro e escuro

## Tecnologias

- Next.js
- React
- TypeScript
- MySQL / TiDB Cloud

## Executando localmente

Instale as dependências:

`npm install`

Crie o banco `taskflow_db` e execute o arquivo `database/schema.sql`.

Copie `.env.example` para `.env.local` e configure os dados de conexão com o banco.

Inicie o projeto:

`npm run dev`

A aplicação estará disponível em `http://localhost:3000`, caso a porta esteja livre.

## Verificações

`npm run lint`

`npm run typecheck`

`npm run build`