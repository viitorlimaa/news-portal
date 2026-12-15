import "dotenv/config";
import z from "zod";

const httpsUrlSchema = z.url().refine(
  (value) => new URL(value).protocol === "https:",
  "A URL deve usar o protocolo HTTPS",
);

const coreSeedSchema = z.object({
  id: z.number().int().positive(),
  titulo: z.string().trim().min(3),
  texto: z.string().trim().min(10),
  imagem: httpsUrlSchema,
  dataPublicacao: z.iso.datetime(),
  tags: z.string().trim().min(1),
  link: httpsUrlSchema,
  ativo: z.union([z.literal(0), z.literal(1)]),
}).strict();

const newsSeedSchema = coreSeedSchema.extend({
  chapeu: z.string().trim().min(1),
  autor: z.string().trim().min(2),
}).strict();

const videosSeedSchema = coreSeedSchema.extend({
  duracao: z.string().trim().min(1),
  url: httpsUrlSchema,
}).strict();

const podcastsSeedSchema = coreSeedSchema.extend({
  duracao: z.string().trim().min(1),
  url: httpsUrlSchema,
}).strict();

const pictureSeedSchema = z.object({
  thumb: httpsUrlSchema,
  thumbNail: httpsUrlSchema,
  credito: z.string().trim().min(1),
  legenda: z.string().trim().min(1),
}).strict();

const galleriesSeedSchema = coreSeedSchema.extend({
  pictures: z.array(pictureSeedSchema).min(1),
}).strict();

const newsData = [
  {
    id: 900001,
    titulo: "MasterChef Brasil 2026: conheça os 18 participantes da nova temporada",
    chapeu: "Reality culinário",
    texto: "A 13ª temporada do MasterChef Brasil já tem seus participantes definidos. Entre os 18 cozinheiros amadores estão uma médica de família pernambucana, uma bombeira militar de Santa Catarina e um estilista de 60 anos de Americana (SP).",
    autor: "Redação Band",
    imagem: "https://picsum.photos/seed/masterchef-2026/800/600",
    dataPublicacao: "2026-06-03T00:00:00.000Z",
    tags: "masterchef,culinária,band,reality",
    link: "https://www.adorocinema.com/televisao/noticias/noticia-1000207056.html",
    ativo: 1,
  },
  {
    id: 900002,
    titulo: "Daniela Dantas é campeã do MasterChef Brasil 2025",
    chapeu: "Temporada 12",
    texto: "A advogada Daniela Dantas conquistou o troféu da 12ª edição do MasterChef Brasil, consolidando uma base de fãs ao longo da temporada.",
    autor: "Redação Band",
    imagem: "https://picsum.photos/seed/daniela-dantas/800/600",
    dataPublicacao: "2025-11-11T00:00:00.000Z",
    tags: "masterchef,campeã,culinária,band",
    link: "https://www.band.com.br/entretenimento/masterchef",
    ativo: 1,
  },
  {
    id: 900003,
    titulo: "MasterChef Brasil estreia 12ª temporada com prêmio recorde de R$ 500 mil",
    chapeu: "Nova temporada",
    texto: "A 12ª temporada do MasterChef Brasil estreou em 27 de maio de 2025 com novidades: os três jurados assumiram também a apresentação.",
    autor: "CNN Brasil",
    imagem: "https://picsum.photos/seed/masterchef-estreia/800/600",
    dataPublicacao: "2025-05-27T00:00:00.000Z",
    tags: "masterchef,estreia,prêmio,band,jacquin",
    link: "https://www.cnnbrasil.com.br/entretenimento/masterchef-brasil-2025-o-que-esperar-da-estreia-da-nova-edicao-do-reality/",
    ativo: 1,
  },
  {
    id: 900004,
    titulo: "Paola Carosella retorna ao MasterChef Brasil como convidada especial",
    chapeu: "Nostalgia na cozinha",
    texto: "Jurada das sete primeiras temporadas, Paola Carosella voltou ao MasterChef Brasil na 12ª edição como convidada.",
    autor: "CNN Brasil",
    imagem: "https://picsum.photos/seed/paola-carosella/800/600",
    dataPublicacao: "2025-05-27T00:00:00.000Z",
    tags: "masterchef,paola,jurada,band,convidada",
    link: "https://www.cnnbrasil.com.br/entretenimento/masterchef-brasil-2025-o-que-esperar-da-estreia-da-nova-edicao-do-reality/",
    ativo: 1,
  },
] as const;

const videosData = [
  {
    id: 910001,
    titulo: "Anna Paula vence final do MasterChef 2020 e dedica prêmio à filha",
    texto: "Cozinheira preparou um prato bem brasileiro e se emocionou ao levar grande prêmio da temporada",
    imagem: "https://thumb.mais.uol.com.br/16886600-xlarge.jpg?ver=1",
    duracao: "00:04:36",
    url: "https://player.mais.uol.com.br/?mediaId=16886600",
    link: "https://entretenimento.band.uol.com.br/videos/16886600/anna-paula-vence-final-do-masterchef-2020-e-dedica-premio-a-filha",
    dataPublicacao: "2020-12-30T03:12:00.000Z",
    tags: "masterchef, masterchef 2020",
    ativo: 1,
  },
  {
    id: 910002,
    titulo: "Muito boa essa mousse de caramelo, diz Jacquin para Marina",
    texto: "Estudante fez uma tartelette de maçã com mousse de caramelo salgado com alguns erros técnicos.",
    imagem: "https://thumb.mais.uol.com.br/16886599-xlarge.jpg?ver=1",
    duracao: "00:01:27",
    url: "https://player.mais.uol.com.br/?mediaId=16886599",
    link: "https://entretenimento.band.uol.com.br/videos/16886599/muito-boa-essa-mousse-de-caramelo-diz-jacquin-para-marina",
    dataPublicacao: "2020-12-30T03:12:00.000Z",
    tags: "masterchef, masterchef 2020",
    ativo: 1,
  },
] as const;

const podcastsData = [
  {
    id: 920001,
    titulo: "Podcast MasterChef: bastidores da cozinha",
    texto: "Episódio especial com histórias por trás da nova temporada.",
    imagem: "https://picsum.photos/seed/masterchef-podcast/800/600",
    url: "https://www.band.com.br/podcast/masterchef.mp3",
    duracao: "24:15",
    dataPublicacao: "2026-06-03T00:00:00.000Z",
    tags: "masterchef,podcast,bastidores",
    link: "https://www.band.com.br/masterchef/podcast",
    ativo: 1,
  },
] as const;

const galleriesData = [
  {
    id: 930001,
    titulo: "Marília Mendonça, Péricles, César Menotti e Maraísa em especial de Natal",
    texto: "Especial de natal com celebridades no MasterChef 2020.",
    imagem: "https://pubimg.band.uol.com.br/files/eb9e64b485e94efc15aa.jpg",
    link: "https://entretenimento.band.uol.com.br/masterchef/noticias/16318389/marilia-mendonca-pericles-maraisa-e-cesar-menotti-participam-de-especial-de-natal-do-masterchef",
    dataPublicacao: "2020-08-12T10:26:00.000Z",
    tags: "masterchef, masterchef 2020",
    ativo: 1,
    pictures: [
      {
        thumb: "https://pubimg.band.uol.com.br/files/eb9e64b485e94efc15aa.jpg",
        thumbNail: "https://pubimg.band.uol.com.br/files/eb9e64b485e94efc15aa.jpg",
        credito: "Carlos Reinis/Band",
        legenda: "No especial de Natal, mais famosos entraram na cozinha do MasterChef",
      },
      {
        thumb: "https://pubimg.band.uol.com.br/files/c41a8db03aa1f66c935e.jpg",
        thumbNail: "https://pubimg.band.uol.com.br/files/c41a8db03aa1f66c935e.jpg",
        credito: "Carlos Reinis/Band",
        legenda: "Foi a vez de César Menotti e Maraísa mostrarem seus dotes culinários",
      },
      {
        thumb: "https://pubimg.band.uol.com.br/files/fad9cc5b705a03195087.jpg",
        thumbNail: "https://pubimg.band.uol.com.br/files/fad9cc5b705a03195087.jpg",
        credito: "Carlos Reinis/Band",
        legenda: "Eles tiveram de enfrentar Péricles e Marília Mendonça no desafio",
      },
    ],
  },
] as const;

function assertUniqueIds(
  items: ReadonlyArray<{ id: number }>,
  resource: string,
): void {
  const ids = new Set<number>();

  for (const item of items) {
    if (ids.has(item.id)) {
      throw new Error(`ID duplicado no seed de ${resource}: ${item.id}`);
    }
    ids.add(item.id);
  }
}

async function runSeed(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error("O seed não pode ser executado em produção");
  }

  if (process.env.NODE_ENV && process.env.NODE_ENV !== "development") {
    throw new Error("O seed só pode ser executado em desenvolvimento");
  }

  process.env.NODE_ENV = "development";

  const validatedData = {
    news: z.array(newsSeedSchema).parse(newsData),
    videos: z.array(videosSeedSchema).parse(videosData),
    podcasts: z.array(podcastsSeedSchema).parse(podcastsData),
    galleries: z.array(galleriesSeedSchema).parse(galleriesData),
  };

  assertUniqueIds(validatedData.news, "news");
  assertUniqueIds(validatedData.videos, "videos");
  assertUniqueIds(validatedData.podcasts, "podcasts");
  assertUniqueIds(validatedData.galleries, "galerias");

  const { default: db } = await import("./db.js");

  try {
    const upsertNews = db.prepare(`
      INSERT INTO news
        (id, titulo, chapeu, texto, autor, imagem, dataPublicacao, tags, link, ativo)
      VALUES
        (@id, @titulo, @chapeu, @texto, @autor, @imagem, @dataPublicacao, @tags, @link, @ativo)
      ON CONFLICT(id) DO UPDATE SET
        titulo = excluded.titulo,
        chapeu = excluded.chapeu,
        texto = excluded.texto,
        autor = excluded.autor,
        imagem = excluded.imagem,
        dataPublicacao = excluded.dataPublicacao,
        tags = excluded.tags,
        link = excluded.link,
        ativo = excluded.ativo
    `);

    const upsertVideos = db.prepare(`
      INSERT INTO videos
        (id, titulo, texto, imagem, duracao, url, link, dataPublicacao, tags, ativo)
      VALUES
        (@id, @titulo, @texto, @imagem, @duracao, @url, @link, @dataPublicacao, @tags, @ativo)
      ON CONFLICT(id) DO UPDATE SET
        titulo = excluded.titulo,
        texto = excluded.texto,
        imagem = excluded.imagem,
        duracao = excluded.duracao,
        url = excluded.url,
        link = excluded.link,
        dataPublicacao = excluded.dataPublicacao,
        tags = excluded.tags,
        ativo = excluded.ativo
    `);

    const upsertPodcasts = db.prepare(`
      INSERT INTO podcasts
        (id, titulo, texto, imagem, url, duracao, dataPublicacao, tags, link, ativo)
      VALUES
        (@id, @titulo, @texto, @imagem, @url, @duracao, @dataPublicacao, @tags, @link, @ativo)
      ON CONFLICT(id) DO UPDATE SET
        titulo = excluded.titulo,
        texto = excluded.texto,
        imagem = excluded.imagem,
        url = excluded.url,
        duracao = excluded.duracao,
        dataPublicacao = excluded.dataPublicacao,
        tags = excluded.tags,
        link = excluded.link,
        ativo = excluded.ativo
    `);

    const upsertGalleries = db.prepare(`
      INSERT INTO galerias
        (id, titulo, texto, imagem, link, dataPublicacao, tags, ativo, fotos)
      VALUES
        (@id, @titulo, @texto, @imagem, @link, @dataPublicacao, @tags, @ativo, @fotos)
      ON CONFLICT(id) DO UPDATE SET
        titulo = excluded.titulo,
        texto = excluded.texto,
        imagem = excluded.imagem,
        link = excluded.link,
        dataPublicacao = excluded.dataPublicacao,
        tags = excluded.tags,
        ativo = excluded.ativo,
        fotos = excluded.fotos
    `);

    const executeSeed = db.transaction(() => {
      for (const item of validatedData.news) upsertNews.run(item);
      for (const item of validatedData.videos) upsertVideos.run(item);
      for (const item of validatedData.podcasts) upsertPodcasts.run(item);
      for (const item of validatedData.galleries) {
        upsertGalleries.run({
          ...item,
          fotos: JSON.stringify(item.pictures),
        });
      }
    });

    executeSeed();
    console.log("Seed executado com sucesso!");
  } finally {
    db.close();
  }
}

runSeed().catch((error: unknown) => {
  console.error("Erro ao executar o seed:", error);
  process.exitCode = 1;
});
