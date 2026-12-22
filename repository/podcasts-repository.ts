import db from "../infra/db.js";
import type { PodcastsInput } from "../validation/input-schemas.js";
import { podcastsSchema, type Podcasts } from "../validation/podcasts-schema.js";

export const PodcastsRepository = {
  async create(input: PodcastsInput): Promise<Podcasts> {
    const { rows } = await db.query(
      `INSERT INTO podcasts (titulo, texto, imagem, url, duracao, "dataPublicacao", tags, link, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [input.titulo, input.texto, input.imagem, input.url, input.duracao, input.dataPublicacao, input.tags, input.link, input.ativo],
    );
    return podcastsSchema.parse(rows[0]);
  },
  async delete(id: string): Promise<boolean> {
    const result = await db.query("DELETE FROM podcasts WHERE id = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  },
  async findById(id: string): Promise<Podcasts | undefined> {
    const { rows } = await db.query("SELECT * FROM podcasts WHERE id = $1", [id]);
    return rows[0] ? podcastsSchema.parse(rows[0]) : undefined;
  },
  async countAll(): Promise<number> {
    const { rows } = await db.query("SELECT COUNT(*)::int AS total FROM podcasts WHERE ativo = TRUE");
    return rows[0].total as number;
  },
  async findAll(page: number, qtd: number): Promise<Podcasts[]> {
    const { rows } = await db.query(
      `SELECT * FROM podcasts WHERE ativo = TRUE ORDER BY "dataPublicacao" DESC, id DESC LIMIT $1 OFFSET $2`,
      [qtd, page * qtd - qtd],
    );
    return podcastsSchema.array().parse(rows);
  },
};
