import pg from "pg";

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
});

const aplicar = process.argv.includes("--apply");
const newsIds = new Set([4, 5, 8, 9, 11]);
const galleryIds = new Set([2, 3]);
const revisao = [];

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não está configurada.");
}

function decodeHtml(value) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, "\"")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (_, decimal) =>
      String.fromCodePoint(Number.parseInt(decimal, 10)));
}

function readAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, "i"));
  return match ? decodeHtml(match[2].trim()) : undefined;
}

function resolveHttpsImage(value, baseUrl) {
  if (!value) return undefined;
  try {
    const url = new URL(decodeHtml(value), baseUrl);
    return url.protocol === "https:" ? url.href : undefined;
  } catch {
    return undefined;
  }
}

async function extractEditorialImage(articleUrl) {
  if (!articleUrl) return undefined;

  const response = await fetch(articleUrl, {
    headers: {
      "User-Agent": "NewsPortal/1.0",
      Accept: "text/html",
    },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    throw new Error(`Página HTTP ${response.status}`);
  }

  const html = await response.text();
  const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((match) => match[0]);

  for (const property of ["og:image", "og:image:url", "twitter:image", "twitter:image:src"]) {
    const tag = metaTags.find((metaTag) => {
      const name = readAttribute(metaTag, "property") ?? readAttribute(metaTag, "name");
      return name?.toLowerCase() === property;
    });
    if (!tag) continue;

    const candidate = resolveHttpsImage(
      readAttribute(tag, "content"),
      response.url || articleUrl,
    );
    if (candidate) return candidate;
  }

  const imageLink = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map((match) => match[0])
    .find((tag) => /rel\s*=\s*(["'])image_src\1/i.test(tag));
  return imageLink
    ? resolveHttpsImage(readAttribute(imageLink, "href"), response.url || articleUrl)
    : undefined;
}

function parsePictures(value) {
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return [];
    }
  }
  return Array.isArray(value) ? value : [];
}

function getGalleryCover(fotos) {
  const first = parsePictures(fotos)[0];
  if (!first || typeof first !== "object") return undefined;
  return resolveHttpsImage(first.thumb ?? first.thumbNail, "https://example.com/");
}

async function updateImage(table, id, link, oldImage, newImage) {
  console.log(`${aplicar ? "Atualizar" : "Prévia"} ${table} ID ${id}:`);
  console.log(`  antiga: ${oldImage ?? "(vazia)"}`);
  console.log(`  nova:   ${newImage}`);

  if (!aplicar) return;

  const result = await pool.query(
    `UPDATE ${table} SET imagem = $1 WHERE id = $2 AND link IS NOT DISTINCT FROM $3`,
    [newImage, id, link],
  );
  if (result.rowCount !== 1) {
    throw new Error(`Registro ${table}/${id} mudou durante a atualização.`);
  }
}

try {
  const plans = [];
  const newsResult = await pool.query(
    "SELECT id, titulo, link, imagem FROM news WHERE id = ANY($1::int[]) ORDER BY id",
    [[...newsIds]],
  );
  const galleryResult = await pool.query(
    "SELECT id, titulo, link, imagem, fotos FROM galerias WHERE id = ANY($1::int[]) ORDER BY id",
    [[...galleryIds]],
  );

  for (const news of newsResult.rows) {
    try {
      const image = await extractEditorialImage(news.link);
      if (!image) {
        revisao.push(`news ID ${news.id} (${news.titulo}): imagem editorial não encontrada`);
        continue;
      }
      plans.push({
        table: "news",
        id: news.id,
        title: news.titulo,
        link: news.link,
        oldImage: news.imagem,
        newImage: image,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      revisao.push(`news ID ${news.id} (${news.titulo}): ${message}`);
    }
  }

  for (const gallery of galleryResult.rows) {
    try {
      const image = getGalleryCover(gallery.fotos);
      if (!image) {
        revisao.push(`galerias ID ${gallery.id} (${gallery.titulo}): foto principal não encontrada`);
        continue;
      }
      plans.push({
        table: "galerias",
        id: gallery.id,
        title: gallery.titulo,
        link: gallery.link,
        oldImage: gallery.imagem,
        newImage: image,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      revisao.push(`galerias ID ${gallery.id} (${gallery.titulo}): ${message}`);
    }
  }

  const foundNewsIds = new Set(newsResult.rows.map((row) => row.id));
  const foundGalleryIds = new Set(galleryResult.rows.map((row) => row.id));
  for (const id of newsIds) {
    if (!foundNewsIds.has(id)) {
      revisao.push(`news ID ${id}: registro não encontrado`);
    }
  }
  for (const id of galleryIds) {
    if (!foundGalleryIds.has(id)) {
      revisao.push(`galerias ID ${id}: registro não encontrado`);
    }
  }

  const selectedImages = new Map();
  for (const plan of plans) {
    const items = selectedImages.get(plan.newImage) ?? [];
    items.push(plan);
    selectedImages.set(plan.newImage, items);
  }
  for (const [image, items] of selectedImages) {
    if (items.length > 1) {
      for (const plan of items) {
        revisao.push(`${plan.table} ID ${plan.id} (${plan.title}): capa selecionada também para ${items.filter((item) => item !== plan).map((item) => `${item.table} ID ${item.id}`).join(", ")} (${image})`);
      }
    }
  }

  const plansForImages = new Set(
    [...selectedImages.values()]
      .filter((items) => items.length === 1)
      .flat()
  );
  for (const plan of plans) {
    if (!plansForImages.has(plan)) continue;
    await updateImage(plan.table, plan.id, plan.link, plan.oldImage, plan.newImage);
  }

  if (revisao.length > 0) {
    console.error("REVISÃO NECESSÁRIA:");
    for (const item of revisao) console.error(`- ${item}`);
    process.exitCode = 1;
  } else {
    console.log(aplicar
      ? "Capas atualizadas."
      : "Prévia concluída. Execute novamente com --apply para atualizar.");
  }
} finally {
  await pool.end();
}
