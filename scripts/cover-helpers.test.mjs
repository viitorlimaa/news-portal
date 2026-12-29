import test from "node:test";
import assert from "node:assert/strict";
import { coverIdentity, editorialImage, findCollisions, galleryImage, galleryImages, supportedImage } from "./cover-helpers.mjs";

test("extrai imagem editorial e resolve endereço relativo", () => {
  assert.equal(editorialImage('<meta content="/foto.jpg?a=1&amp;b=2" property="og:image">', "https://example.com/artigo"),
    "https://example.com/foto.jpg?a=1&b=2");
});

test("ignora imagens inválidas e hosts fora da lista", () => {
  assert.equal(supportedImage("http://example.com/a", ["example.com"]), undefined);
  assert.equal(supportedImage("https://other.example/a", ["example.com"]), undefined);
  assert.equal(supportedImage("https://example.com/a", ["example.com"]), "https://example.com/a");
});

test("lê fotos de galeria em JSON e rejeita endereços relativos", () => {
  assert.equal(galleryImage('[{"thumb":"https://example.com/foto.jpg"}]'), "https://example.com/foto.jpg");
  assert.equal(galleryImage('[{"thumb":"/foto.jpg"}]'), undefined);
  assert.equal(galleryImage("inválido"), undefined);
});

test("detecta colisão com registros fora da seleção", () => {
  const records = [
    { table: "news", id: 1, imagem: "https://example.com/a" },
    { table: "videos", id: 2, imagem: "https://example.com/b" },
  ];
  const plans = [{ table: "news", id: 1, newImage: "https://example.com/b#fragmento" }];
  assert.deepEqual(findCollisions(records, plans), [
    ["https://example.com/b", ["news/1", "videos/2"]],
  ]);
});

test("avalia o estado final quando duas capas são trocadas", () => {
  const records = [
    { table: "news", id: 1, imagem: "https://example.com/a" },
    { table: "news", id: 2, imagem: "https://example.com/b" },
  ];
  const plans = [
    { table: "news", id: 1, newImage: "https://example.com/b" },
    { table: "news", id: 2, newImage: "https://example.com/a" },
  ];
  assert.deepEqual(findCollisions(records, plans), []);
});

test("reconhece a mesma foto Unsplash em tamanhos diferentes", () => {
  const a = "https://images.unsplash.com/photo-123?auto=format&w=600&q=80";
  const b = "https://images.unsplash.com/photo-123?w=1200&fit=crop";
  assert.equal(coverIdentity(a), coverIdentity(b));
  assert.equal(findCollisions(
    [{ table: "galerias", id: 2, imagem: a }, { table: "galerias", id: 3, imagem: b }],
    [{ table: "galerias", id: 3, newImage: b }],
  ).length, 1);
});

test("considera as demais fotos da galeria", () => {
  assert.deepEqual(galleryImages([{ thumb: "https://example.com/a" }, { thumbNail: "https://example.com/b" }]),
    ["https://example.com/a", "https://example.com/b"]);
});
