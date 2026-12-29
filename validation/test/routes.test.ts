import request from "supertest";
import "../../shared/container.js";
import startup from "../../src/startup.js";
import db from "../../infra/db.js";

const ADMIN_API_KEY = "test-admin-key-at-least-32-characters";
const authorization = `Bearer ${ADMIN_API_KEY}`;

describe("rotas HTTP", () => {
  beforeEach(async () => {
    await db.query("TRUNCATE news, videos, podcasts, galerias RESTART IDENTITY CASCADE");
  });

  afterAll(async () => {
    await db.end();
  });

  const createNews = async (
    titulo: string,
    dataPublicacao: string,
    ativo: boolean,
    link = `https://example.com/noticia/${encodeURIComponent(titulo)}`,
  ) => request(startup.app)
    .post("/api/v1/news")
    .set("Authorization", authorization)
    .send({
      titulo,
      chapeu: "Teste",
      texto: "Texto de teste",
      autor: "Redacao",
      imagem: "https://example.com/imagem.jpg",
      dataPublicacao,
      tags: "teste",
      link,
      ativo,
    });

  it("lista noticias com paginacao valida", async () => {
    const response = await request(startup.app).get("/api/v1/news/1/1");

    expect(response.status).toBe(200);
    expect(response.body.result).toEqual(
      expect.objectContaining({ Page: 1, Qtd: 1 }),
    );
  });

  it("bloqueia um corpo invalido ao criar noticia", async () => {
    const response = await request(startup.app)
      .post("/api/v1/news")
      .set("Authorization", authorization)
      .send({ titulo: "" });

    expect(response.status).toBe(400);
  });

  it("retorna 409 ao tentar criar uma noticia com link duplicado", async () => {
    const duplicateLink = "https://example.com/noticia/duplicada";
    const first = await createNews(
      "Primeira notícia",
      "2026-12-15T12:00:00.000Z",
      true,
      duplicateLink,
    );
    const duplicate = await createNews(
      "Notícia repetida",
      "2026-12-16T12:00:00.000Z",
      true,
      duplicateLink,
    );

    expect(first.status).toBe(201);
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error).toBe("Já existe uma publicação com este link.");
  });

  it("retorna 404 ao buscar noticia inexistente", async () => {
    const response = await request(startup.app).get("/api/v1/news/999999999");

    expect(response.status).toBe(404);
  });

  it("lista apenas noticias ativas em ordem de data e id", async () => {
    const inactive = await createNews(
      "Inativa",
      "2026-12-15T12:00:00.000Z",
      false,
    );
    await createNews(
      "Mais antiga",
      "2026-12-14T10:00:00.000Z",
      true,
    );
    await createNews(
      "Mais nova",
      "2026-12-15T10:00:00.000Z",
      true,
    );
    await createNews(
      "Empate maior id",
      "2026-12-15T10:00:00.000Z",
      true,
    );

    expect(inactive.status).toBe(201);

    const listResponse = await request(startup.app).get("/api/v1/news/1/50");

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.result.Total).toBe(3);
    expect(listResponse.body.result.Data.map(
      (item: { titulo: string }) => item.titulo,
    )).toEqual(["Empate maior id", "Mais nova", "Mais antiga"]);

    const inactiveDetail = await request(startup.app)
      .get(`/api/v1/news/${inactive.body.result.id}`);

    expect(inactiveDetail.status).toBe(200);
  });

  it.each([
    ["notícias", "/api/v1/news", "news", {
      titulo: "Notícia protegida",
      texto: "Texto protegido",
      imagem: "https://example.com/noticia.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/noticia/protegida",
      ativo: true,
      chapeu: "Teste",
      autor: "Redacao",
    }],
    ["vídeos", "/api/v1/videos", "videos", {
      titulo: "Vídeo protegido",
      texto: "Texto protegido",
      imagem: "https://example.com/video.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/video/protegido",
      ativo: true,
      url: "https://example.com/video.mp4",
      duracao: "10:00",
    }],
    ["podcasts", "/api/v1/podcasts", "podcasts", {
      titulo: "Podcast protegido",
      texto: "Texto protegido",
      imagem: "https://example.com/podcast.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/podcast/protegido",
      ativo: true,
      url: "https://example.com/podcast.mp3",
      duracao: "20:00",
    }],
    ["galerias", "/api/v1/galleries", "galerias", {
      titulo: "Galeria protegida",
      texto: "Texto protegido",
      imagem: "https://example.com/galeria.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/galeria/protegida",
      ativo: true,
      pictures: [{
        thumb: "https://example.com/thumb.jpg",
        thumbNail: "https://example.com/thumbnail.jpg",
        credito: "Teste",
        legenda: "Legenda",
      }],
    }],
  ])("protege o POST de %s", async (_name, route, table, body) => {
    const withoutKey = await request(startup.app).post(route).send(body);
    const withWrongKey = await request(startup.app)
      .post(route)
      .set("Authorization", "Bearer chave-incorreta")
      .send(body);

    expect(withoutKey.status).toBe(401);
    expect(withWrongKey.status).toBe(401);

    const count = await db.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
    expect(count.rows[0].count).toBe(0);

    const withKey = await request(startup.app)
      .post(route)
      .set("Authorization", authorization)
      .send(body);

    expect(withKey.status).toBe(201);
  });

  it.each([
    ["notícias", "/api/v1/news", "news", {
      titulo: "Excluir notícia",
      texto: "Texto protegido",
      imagem: "https://example.com/excluir-noticia.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/excluir/noticia",
      ativo: true,
      chapeu: "Teste",
      autor: "Redacao",
    }],
    ["vídeos", "/api/v1/videos", "videos", {
      titulo: "Excluir vídeo",
      texto: "Texto protegido",
      imagem: "https://example.com/excluir-video.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/excluir/video",
      ativo: true,
      url: "https://example.com/excluir.mp4",
      duracao: "10:00",
    }],
    ["podcasts", "/api/v1/podcasts", "podcasts", {
      titulo: "Excluir podcast",
      texto: "Texto protegido",
      imagem: "https://example.com/excluir-podcast.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/excluir/podcast",
      ativo: true,
      url: "https://example.com/excluir.mp3",
      duracao: "20:00",
    }],
    ["galerias", "/api/v1/galleries", "galerias", {
      titulo: "Excluir galeria",
      texto: "Texto protegido",
      imagem: "https://example.com/excluir-galeria.jpg",
      dataPublicacao: "2026-12-15T12:00:00.000Z",
      tags: "teste",
      link: "https://example.com/excluir/galeria",
      ativo: true,
      pictures: [{
        thumb: "https://example.com/excluir-thumb.jpg",
        thumbNail: "https://example.com/excluir-thumbnail.jpg",
        credito: "Teste",
        legenda: "Legenda",
      }],
    }],
  ])("protege o DELETE de %s", async (_name, route, table, body) => {
    const created = await request(startup.app)
      .post(route)
      .set("Authorization", authorization)
      .send(body);
    expect(created.status).toBe(201);

    const id = created.body.result.id;
    const withoutKey = await request(startup.app).delete(`${route}/${id}`);
    const withWrongKey = await request(startup.app)
      .delete(`${route}/${id}`)
      .set("Authorization", "Bearer chave-incorreta");

    expect(withoutKey.status).toBe(401);
    expect(withWrongKey.status).toBe(401);

    const count = await db.query(`SELECT COUNT(*)::int AS count FROM ${table}`);
    expect(count.rows[0].count).toBe(1);

    const withKey = await request(startup.app)
      .delete(`${route}/${id}`)
      .set("Authorization", authorization);

    expect(withKey.status).toBe(204);
  });
});
