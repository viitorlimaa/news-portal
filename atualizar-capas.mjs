/* global process, URL, fetch, AbortSignal, console */
import "dotenv/config";
import pg from "pg";
import { readFile, writeFile } from "node:fs/promises";
import { coverIdentity, editorialImage, findCollisions, galleryImages, supportedImage } from "./scripts/cover-helpers.mjs";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL não está configurada.");

const hosts = JSON.parse(await readFile(new URL("./scripts/allowed-image-hosts.json", import.meta.url), "utf8"));
const overrides = JSON.parse(await readFile(new URL("./scripts/cover-overrides.json", import.meta.url), "utf8"));
const apply = process.argv.includes("--apply");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const targets = { news: [4, 5, 8, 9, 11], galerias: [2, 3] };
const tables = ["news", "videos", "podcasts", "galerias"];

async function readRecords(db) {
  const records = [];
  for (const table of tables) {
    const columns = table === "galerias" ? "fotos" : "NULL AS fotos";
    const result = await db.query("SELECT id, titulo, link, imagem, " + columns + " FROM " + table + " ORDER BY id");
    records.push(...result.rows.map((row) => ({ ...row, table })));
  }
  return records;
}

function targetRecords(records) {
  return Object.entries(targets).flatMap(([table, ids]) => ids.map((id) => {
    const record = records.find((row) => row.table === table && row.id === id);
    if (!record) throw new Error("Registro não encontrado: " + table + "/" + id);
    return record;
  }));
}

async function articleImage(link) {
  if (!link || new URL(link).protocol !== "https:") throw new Error("Link editorial HTTPS inválido");
  const response = await fetch(link, {
    headers: { "User-Agent": "NewsPortal/1.0", Accept: "text/html" },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("Página HTTP " + response.status);
  return editorialImage(await response.text(), response.url || link);
}

async function main() {
  const records = await readRecords(pool);
  const selected = targetRecords(records);
  const plans = [];
  const issues = [];
  for (const record of selected) {
    try {
      const key = record.table + "/" + record.id;
      let candidate;
      if (Object.hasOwn(overrides, key)) {
        candidate = overrides[key];
      } else if (record.table === "news") {
        candidate = await articleImage(record.link);
      } else {
        const occupied = new Set([
          ...records.filter((row) => row.table + "/" + row.id !== key).map((row) => coverIdentity(row.imagem)),
          ...plans.map((plan) => coverIdentity(plan.newImage)),
        ]);
        candidate = galleryImages(record.fotos).find((image) =>
          supportedImage(image, hosts) && !occupied.has(coverIdentity(image)));
      }
      const newImage = supportedImage(candidate, hosts);
      if (!newImage) throw new Error("Imagem ausente ou domínio não aceito pela lista do frontend");
      plans.push({ ...record, newImage });
    } catch (error) {
      issues.push(record.table + "/" + record.id + " (" + record.titulo + "): " + error.message);
    }
  }
  const collisions = findCollisions(records, plans);
  for (const [, keys] of collisions) issues.push("Capa repetida após alterações: " + keys.join(", "));
  for (const plan of plans) {
    console.log(plan.table + "/" + plan.id + " — " + plan.titulo);
    console.log("  antiga: " + (plan.imagem ?? "(vazia)"));
    console.log("  nova:   " + plan.newImage);
  }
  if (issues.length) throw new Error("Nenhuma alteração aplicada. Revisar:\n" + issues.join("\n"));
  if (!apply) {
    console.log("Prévia concluída. Confira as imagens e execute npm run capas:apply para aplicar.");
    return;
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("LOCK TABLE news, videos, podcasts, galerias IN SHARE ROW EXCLUSIVE MODE");
    const current = await readRecords(client);
    if (JSON.stringify(targetRecords(current)) !== JSON.stringify(selected)) {
      throw new Error("Os registros selecionados mudaram. Execute a prévia novamente.");
    }
    if (findCollisions(current, plans).length) {
      throw new Error("Há novas capas repetidas. Execute a prévia novamente.");
    }
    const backupPath = "capas-backup-" + Date.now() + ".json";
    await writeFile(backupPath, JSON.stringify(plans.map(({ table, id, imagem, newImage }) =>
      ({ table, id, imagem, newImage })), null, 2), { flag: "wx", mode: 0o600 });
    console.log("Backup das capas anteriores: " + backupPath);
    for (const plan of plans) {
      const result = await client.query("UPDATE " + plan.table + " SET imagem = $1 WHERE id = $2", [plan.newImage, plan.id]);
      if (result.rowCount !== 1) throw new Error("Falha ao atualizar " + plan.table + "/" + plan.id);
    }
    await client.query("COMMIT");
    console.log("Capas atualizadas.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
