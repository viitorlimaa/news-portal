/* global URL */
export function decodeHtml(value) {
  return value.replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (match, hex) => decodeCodePoint(match, parseInt(hex, 16)))
    .replace(/&#([0-9]+);/g, (match, decimal) => decodeCodePoint(match, Number(decimal)));
}

function decodeCodePoint(original, value) {
  return Number.isInteger(value) && value >= 0 && value <= 0x10ffff
    ? String.fromCodePoint(value) : original;
}

function attribute(tag, name) {
  const match = tag.match(new RegExp("(?:^|\\s)" + name + "\\s*=\\s*([\"'])([\\s\\S]*?)\\1", "i"));
  return match ? decodeHtml(match[2].trim()) : undefined;
}

export function editorialImage(html, pageUrl) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const property of ["og:image", "og:image:url", "twitter:image", "twitter:image:src"]) {
    for (const tag of tags) {
      const name = attribute(tag, "property") ?? attribute(tag, "name");
      if (name?.toLowerCase() !== property) continue;
      const image = imageUrl(attribute(tag, "content"), pageUrl);
      if (image) return image;
    }
  }
  return undefined;
}

export function imageUrl(value, base) {
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    const url = new URL(value.trim(), base);
    if (url.protocol !== "https:" || url.username || url.password) return undefined;
    url.hash = "";
    return url.href;
  } catch {
    return undefined;
  }
}

export function supportedImage(value, hosts) {
  const normalized = imageUrl(value);
  if (!normalized) return undefined;
  const url = new URL(normalized);
  return !url.port && hosts.includes(url.hostname) ? normalized : undefined;
}

export function galleryImages(fotos) {
  let pictures = fotos;
  if (typeof pictures === "string") {
    try { pictures = JSON.parse(pictures); } catch { return []; }
  }
  if (!Array.isArray(pictures)) return [];
  return pictures.flatMap((picture) => {
    if (!picture || typeof picture !== "object") return [];
    const image = imageUrl(picture.thumb) ?? imageUrl(picture.thumbNail);
    return image ? [image] : [];
  });
}

export function galleryImage(fotos) {
  return galleryImages(fotos)[0];
}

// O Unsplash usa parâmetros de tamanho e corte para a mesma fotografia.
export function coverIdentity(value) {
  const normalized = imageUrl(value);
  if (!normalized) return undefined;
  const url = new URL(normalized);
  if (url.hostname === "images.unsplash.com") {
    for (const key of ["w", "h", "q", "fit", "crop", "auto", "dpr", "fm", "ixid", "ixlib"]) {
      url.searchParams.delete(key);
    }
    url.searchParams.sort();
  }
  return url.href;
}

export function findCollisions(records, plans) {
  const replacements = new Map(plans.map((plan) => [plan.table + "/" + plan.id, plan.newImage]));
  const images = new Map();
  for (const record of records) {
    const key = record.table + "/" + record.id;
    const value = replacements.get(key) ?? record.imagem;
    const image = coverIdentity(value);
    if (!image) continue;
    const keys = images.get(image) ?? [];
    keys.push(key);
    images.set(image, keys);
  }
  const targets = new Set(replacements.keys());
  return [...images.entries()].filter(([, keys]) =>
    keys.length > 1 && keys.some((key) => targets.has(key)));
}
