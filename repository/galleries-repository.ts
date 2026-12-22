import db from "../infra/db.js";
import { galleriesSchema, type Galleries } from "../validation/galleries-schema.js";
import type { GalleriesInput } from "../validation/input-schemas.js";
import { picturesSchema, type Pictures } from "../validation/pictures-schema.js";

function mapPictures(value: unknown): Pictures[] {
  if (typeof value === "string") {
    try { value = JSON.parse(value) as unknown; }
    catch { throw new Error("O campo fotos da galeria contém JSON inválido"); }
  }
  if (value == null) return [];
  if (!Array.isArray(value)) throw new Error("O campo fotos da galeria deve ser um array JSON");
  return value.map((item: unknown) => picturesSchema.parse(
    typeof item === "string" ? { thumb: item, thumbNail: item, credito: "", legenda: "" } : item,
  ));
}

function mapGallery(row: Record<string, unknown>): Galleries {
  const { fotos, ...data } = row;
  return galleriesSchema.parse({ ...data, pictures: mapPictures(fotos) });
}

export const galleriesRepository = {
  async create(input: GalleriesInput): Promise<Galleries> {
    const { rows } = await db.query(
      `INSERT INTO galerias (titulo, texto, imagem, link, "dataPublicacao", tags, ativo, fotos)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb) RETURNING *`,
      [input.titulo, input.texto, input.imagem, input.link, input.dataPublicacao, input.tags, input.ativo, JSON.stringify(input.pictures)],
    );
    return mapGallery(rows[0] as Record<string, unknown>);
  },
  async delete(id: string): Promise<boolean> {
    const result = await db.query("DELETE FROM galerias WHERE id = $1", [id]);
    return (result.rowCount ?? 0) > 0;
  },
  async findById(id: string): Promise<Galleries | undefined> {
    const { rows } = await db.query("SELECT * FROM galerias WHERE id = $1", [id]);
    return rows[0] ? mapGallery(rows[0] as Record<string, unknown>) : undefined;
  },
  async countAll(): Promise<number> {
    const { rows } = await db.query("SELECT COUNT(*)::int AS total FROM galerias WHERE ativo = TRUE");
    return rows[0].total as number;
  },
  async findAll(page: number, qtd: number): Promise<Galleries[]> {
    const { rows } = await db.query(
      `SELECT * FROM galerias WHERE ativo = TRUE ORDER BY "dataPublicacao" DESC, id DESC LIMIT $1 OFFSET $2`,
      [qtd, page * qtd - qtd],
    );
    return rows.map((row) => mapGallery(row as Record<string, unknown>));
  },
};
