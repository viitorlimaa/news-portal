import db from "../infra/db.js";
import type { NewsInput } from "../validation/input-schemas.js";
import { newsSchema, type News } from "../validation/news-schema.js";

export const NewsRepository = {
  async create(input: NewsInput): Promise<News> {
    const { rows } = await db.query(
      `INSERT INTO news (titulo, chapeu, texto, autor, imagem, "dataPublicacao", tags, link, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [input.titulo, input.chapeu, input.texto, input.autor, input.imagem, input.dataPublicacao, input.tags, input.link, input.ativo],
    );
    return newsSchema.parse(rows[0]);
  },
  async delete(id: string): Promise<boolean> {
    const result = await db.query("DELETE FROM news WHERE id = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  },
  async findById(id: string): Promise<News | undefined> {
    const { rows } = await db.query("SELECT * FROM news WHERE id = $1", [id]);
    return rows[0] ? newsSchema.parse(rows[0]) : undefined;
  },
  async countAll(): Promise<number> {
    const { rows } = await db.query("SELECT COUNT(*)::int AS total FROM news WHERE ativo = TRUE");
    return rows[0].total as number;
  },
  async findAll(page: number, qtd: number): Promise<News[]> {
    const { rows } = await db.query(
      `SELECT * FROM news WHERE ativo = TRUE ORDER BY "dataPublicacao" DESC, id DESC LIMIT $1 OFFSET $2`,
      [qtd, page * qtd - qtd],
    );
    return newsSchema.array().parse(rows);
  },
};
