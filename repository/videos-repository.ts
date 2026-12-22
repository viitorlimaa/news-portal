import db from "../infra/db.js";
import type { VideosInput } from "../validation/input-schemas.js";
import { videosSchema, type Videos } from "../validation/videos-schema.js";

export const videosRepository = {
  async create(input: VideosInput): Promise<Videos> {
    const { rows } = await db.query(
      `INSERT INTO videos (titulo, texto, imagem, duracao, url, link, "dataPublicacao", tags, ativo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [input.titulo, input.texto, input.imagem, input.duracao, input.url, input.link, input.dataPublicacao, input.tags, input.ativo],
    );
    return videosSchema.parse(rows[0]);
  },
  async delete(id: string): Promise<boolean> {
    const result = await db.query("DELETE FROM videos WHERE id = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  },
  async findById(id: string): Promise<Videos | undefined> {
    const { rows } = await db.query("SELECT * FROM videos WHERE id = $1", [id]);
    return rows[0] ? videosSchema.parse(rows[0]) : undefined;
  },
  async countAll(): Promise<number> {
    const { rows } = await db.query("SELECT COUNT(*)::int AS total FROM videos WHERE ativo = TRUE");
    return rows[0].total as number;
  },
  async findAll(page: number, qtd: number): Promise<Videos[]> {
    const { rows } = await db.query(
      `SELECT * FROM videos WHERE ativo = TRUE ORDER BY "dataPublicacao" DESC, id DESC LIMIT $1 OFFSET $2`,
      [qtd, page * qtd - qtd],
    );
    return videosSchema.array().parse(rows);
  },
};
