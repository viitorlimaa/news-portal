# News Portal

Backend em TypeScript para consulta e gestão de notícias, vídeos, podcasts e galerias.

## Descrição

Este projeto expõe uma API REST para consultar e gerenciar conteúdos de um portal de notícias. Ele foi desenvolvido com Node.js, Express e PostgreSQL, com validação de entradas utilizando Zod.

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
- PostgreSQL (Neon)
- pg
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

`PORT` e `NODE_ENV` têm padrões. `DATABASE_URL` é obrigatória para conectar ao PostgreSQL; sem ela, a aplicação encerra com erro de configuração.
`ADMIN_API_KEY` é obrigatória e precisa ter pelo menos 32 caracteres. Sem ela, a aplicação não sobe.

## Variáveis de ambiente

```env
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require
ADMIN_API_KEY=substitua_por_uma_chave_secreta_com_pelo_menos_32_caracteres
NODE_ENV=development
```

- `PORT`: porta HTTP. Deve ser um número inteiro entre 1 e 65535. O padrão é `5000`.
- `DATABASE_URL`: URL de conexão PostgreSQL. Configure o valor real somente nos segredos do ambiente local e do Render.
- `ADMIN_API_KEY`: chave secreta usada nas operações de criação e exclusão. Envie-a no cabeçalho `Authorization: Bearer <chave>`. Configure antes da implantação no Render.
- `NODE_ENV`: controla o seed. O seed só aceita `development` e é bloqueado em `production`.

No PowerShell, as variáveis podem ser definidas para a sessão atual:

```powershell
$env:PORT = "5001"
$env:DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/news_portal"
$env:ADMIN_API_KEY = "substitua_por_uma_chave_secreta_com_pelo_menos_32_caracteres"
```

Para removê-las:

```powershell
Remove-Item Env:PORT
Remove-Item Env:DATABASE_URL
Remove-Item Env:ADMIN_API_KEY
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

O comando inicia `dist/src/program.js`. Execute-o a partir da raiz do projeto, pois a pasta `migrations/` é resolvida a partir do diretório atual.

## Seed de desenvolvimento

```bash
npm run seed
```

O seed usa o `DATABASE_URL` configurado, executa as migrations antes de inserir dados e atualiza os registros com IDs fixos de forma idempotente. Ele valida todas as URLs como HTTPS e não pode ser executado com `NODE_ENV=production`. Não configure o comando de seed como comando de inicialização do Render.

## Links duplicados

Antes de aplicar a migration `005_unique_links.sql` em um banco já existente, execute esta consulta no editor SQL do Neon e resolva as duplicatas retornadas. A migration cria um índice único para `link` em cada tabela e não remove registros existentes:

```sql
SELECT 'news' AS tabela, link, array_agg(id) AS ids
FROM news
GROUP BY link HAVING COUNT(*) > 1

UNION ALL

SELECT 'videos', link, array_agg(id)
FROM videos
GROUP BY link HAVING COUNT(*) > 1

UNION ALL

SELECT 'podcasts', link, array_agg(id)
FROM podcasts
GROUP BY link HAVING COUNT(*) > 1

UNION ALL

SELECT 'galerias', link, array_agg(id)
FROM galerias
GROUP BY link HAVING COUNT(*) > 1;
```

Depois de resolver as duplicatas, reinicie a aplicação para aplicar a migration. Tentativas de criar publicações com links já existentes retornam `409 Conflict`.

## Correção das capas existentes

O script processa notícias 4, 5, 8, 9 e 11 e galerias 2 e 3. Confirme os títulos e o banco antes de aplicar. Para notícias, tenta ler a imagem editorial na página original. Para galerias, procura uma foto cadastrada que ainda não esteja em uso.

Se a página não fornecer uma imagem utilizável, edite `scripts/cover-overrides.json` com URLs reais de imagens que você conferiu. As chaves são IDs por tabela, por exemplo `news/4` e `galerias/2`. O arquivo inicialmente contém um objeto vazio. As URLs devem usar um domínio da lista `scripts/allowed-image-hosts.json`, sincronizada com o frontend. Não use URLs de exemplo como capas reais.

A comparação reconhece variantes de tamanho e corte de uma mesma foto do Unsplash. Para outros provedores, compara as URLs completas. Se faltar uma capa válida ou houver colisão, nenhuma alteração é gravada.

Com DATABASE_URL no ambiente ou no .env da raiz, execute

```powershell
npm run test:covers
npm run capas
```

Revise títulos e URLs na prévia. Após resolver todas as pendências e confirmar o banco de destino, execute

```powershell
npm run capas:apply
```

A aplicação recalcula a prévia, confere alterações concorrentes e salva as capas anteriores em `capas-backup-*.json` antes da gravação transacional. A leitura de metadados não comprova que a imagem corresponde à matéria ou está disponível.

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

Cria uma notícia. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### DELETE /api/v1/news/:id

Remove uma notícia. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### GET /api/v1/videos/:page/:qtd

Retorna vídeos paginados.

### GET /api/v1/videos/:id

Retorna um vídeo por ID.

### POST /api/v1/videos

Cria um vídeo. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### DELETE /api/v1/videos/:id

Remove um vídeo. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### GET /api/v1/podcasts/:page/:qtd

Retorna podcasts paginados.

### GET /api/v1/podcasts/:id

Retorna um podcast por ID.

### POST /api/v1/podcasts

Cria um podcast. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### DELETE /api/v1/podcasts/:id

Remove um podcast. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### GET /api/v1/galleries/:page/:qtd

Retorna galerias paginadas.

### GET /api/v1/galleries/:id

Retorna uma galeria por ID.

### POST /api/v1/galleries

Cria uma galeria. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

### DELETE /api/v1/galleries/:id

Remove uma galeria. Exige `Authorization: Bearer <ADMIN_API_KEY>`.

## Banco de dados

O projeto utiliza PostgreSQL. Ao iniciar, o sistema executa uma vez os arquivos numerados `.sql` da pasta `migrations/` que ainda não foram registrados. As migrations são serializadas com advisory lock e cada arquivo roda em transação.

### Neon e Render

1. Copie a URL de conexão PostgreSQL do Neon e adicione-a ao serviço Web Service do Render como variável secreta `DATABASE_URL`.
2. Configure `NODE_ENV=production` no Render. Não inclua a URL no repositório nem em logs.
3. Use `npm ci` como build command e `npm start` como start command. O startup aplica migrations antes de iniciar o servidor.
4. Não é necessário Persistent Disk; os dados ficam no banco Neon.

Todas as rotas de escrita exigem `Authorization: Bearer <ADMIN_API_KEY>`. Configure a variável no Render antes da implantação.

### Testes de integração

Os testes de rotas precisam de um PostgreSQL exclusivo para testes. Inicie a configuração local com `docker compose up -d postgres` e use `postgres://postgres:postgres@127.0.0.1:5432/news_portal_test` como `DATABASE_URL`. O conjunto de rotas limpa as tabelas antes de cada teste.

## Licença

Este projeto está licenciado sob a licença MIT.
