# News Portal

Backend em TypeScript para consulta e gestão de notícias, vídeos, podcasts e galerias.

## Descrição

Este projeto expõe uma API REST para consultar e gerenciar conteúdos de um portal de notícias. Ele foi desenvolvido com Node.js, Express e SQLite, com validação de entradas utilizando Zod.

## Funcionalidades

- Retorna a versão da API no endpoint raiz
- Lista notícias paginadas
- Retorna notícia por ID
- Cria notícias
- Remove notícias
- Lista vídeos paginados
- Retorna vídeo por ID
- Cria vídeos
- Remove vídeos
- Lista podcasts paginados
- Retorna podcast por ID
- Cria podcasts
- Remove podcasts
- Lista galerias paginadas
- Retorna galeria por ID
- Cria galerias
- Remove galerias

## Stack

- TypeScript
- Node.js
- Express
- SQLite
- better-sqlite3
- Zod
- tsyringe
- reflect-metadata
- tsx
- Jest

## Requisitos

- Node.js 20+
- npm

## Instalação

```bash
npm ci
```

## Configuração de ambiente

Crie um arquivo `.env` com base no exemplo:

```bash
copy .env.example .env
```

O arquivo `.env` é opcional. Quando ele não existe, os valores padrão são usados.

## Variáveis de ambiente

```env
PORT=5000
DB_PATH=./database.db
NODE_ENV=development
```

- `PORT`: porta HTTP. Deve ser um número inteiro entre 1 e 65535. O padrão é `5000`.
- `DB_PATH`: caminho do arquivo SQLite. Caminhos relativos são resolvidos a partir da raiz do projeto. O padrão é `./database.db`.
- `NODE_ENV`: controla o seed. O seed só aceita `development` e é bloqueado em `production`.

No PowerShell, as variáveis podem ser definidas para a sessão atual:

```powershell
$env:PORT = "5001"
$env:DB_PATH = "./teste.db"
```

Para removê-las:

```powershell
Remove-Item Env:PORT
Remove-Item Env:DB_PATH
```

## Execução em desenvolvimento

```bash
npm run dev
```

O servidor será iniciado em:

```text
http://localhost:5000
```

## Build

```bash
npm run build
```

O build limpa `dist/` e gera o JavaScript em `dist/src/`.

## Execução em produção

```bash
npm start
```

O comando inicia `dist/src/program.js`. Execute-o a partir da raiz do projeto, pois o banco e a pasta `migrations/` são resolvidos a partir do diretório atual.

## Seed de desenvolvimento

```bash
npm run seed
```

O seed usa o `DB_PATH` configurado, executa as migrations antes de inserir dados e atualiza os registros com IDs fixos de forma idempotente. Ele valida todas as URLs como HTTPS e não pode ser executado com `NODE_ENV=production`.

## Verificação de tipos

```bash
npm run check
```

## Lint

```bash
npm run lint
```

## Testes

```bash
npm test
```

## API

### GET /

Retorna a versão da API.

### GET /api/v1/news/:page/:qtd

Retorna notícias paginadas.

### GET /api/v1/news/:id

Retorna uma notícia por ID.

### POST /api/v1/news

Cria uma notícia.

### DELETE /api/v1/news/:id

Remove uma notícia.

### GET /api/v1/videos/:page/:qtd

Retorna vídeos paginados.

### GET /api/v1/videos/:id

Retorna um vídeo por ID.

### POST /api/v1/videos

Cria um vídeo.

### DELETE /api/v1/videos/:id

Remove um vídeo.

### GET /api/v1/podcasts/:page/:qtd

Retorna podcasts paginados.

### GET /api/v1/podcasts/:id

Retorna um podcast por ID.

### POST /api/v1/podcasts

Cria um podcast.

### DELETE /api/v1/podcasts/:id

Remove um podcast.

### GET /api/v1/galleries/:page/:qtd

Retorna galerias paginadas.

### GET /api/v1/galleries/:id

Retorna uma galeria por ID.

### POST /api/v1/galleries

Cria uma galeria.

### DELETE /api/v1/galleries/:id

Remove uma galeria.

## Banco de dados

O projeto utiliza SQLite. Por padrão, o banco fica em `database.db`. Ao iniciar, o sistema executa os arquivos `.sql` da pasta `migrations/` que ainda não foram registrados.

## Licença

Este projeto está licenciado sob a licença MIT.
