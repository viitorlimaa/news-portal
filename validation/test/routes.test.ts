import request from "supertest";
import "../../shared/container.js";
import startup from "../../src/startup.js";
import db from "../../infra/db.js";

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
});
