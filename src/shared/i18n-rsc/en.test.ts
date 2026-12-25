// FR-ONB-02: setiap teks layar punya padanan bahasa Inggris, dengan isian yang sama.
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { expect, test } from "vitest";
import { EN } from "./en";

const SKIPPED = /component-gallery|api-routes|i18n|privacy|manifest\.ts|\.test\./; // galeri hanya untuk pengembang; kebijakan privasi punya ringkasan Inggrisnya sendiri
/** Sama di kedua bahasa. */
const SAME = new Set(["Bahasa Indonesia", "English", "Android", "Macintosh", "Escape", "ArrowDown", "ArrowUp", "Enter", "Notification", "PushManager", "Chest strap", "Armband", "Road bike", "Gravel"]);

/** Teks di dalam t(), juga di cabang `a ? "x" : "y"`, dan konstanta yang diterjemahkan saat dipakai (diawali huruf besar). */
function textsIn(path: string): string[] {
  const texts: string[] = [];
  const isTranslate = (node: ts.Node): boolean => ts.isCallExpression(node) && node.expression.getText() === "t";
  const visit = (node: ts.Node, inT: boolean): void => {
    if (ts.isImportDeclaration(node) || ts.isLiteralTypeNode(node)) return;
    if (ts.isStringLiteralLike(node) && (inT || /^[“]?(?:[A-Z][a-z]|PACEY )/.test(node.text))) texts.push(node.text);
    if (node.kind === ts.SyntaxKind.JsxText && /[A-Za-z]{2}/.test(node.getText())) texts.push(node.getText().trim());
    const next = isTranslate(node) || (inT && ts.isConditionalExpression(node));
    ts.forEachChild(node, (child) => visit(child, next && !(ts.isConditionalExpression(node) && child === node.condition)));
  };
  visit(ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX), false);
  return texts;
}

const files = readdirSync("src", { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !SKIPPED.test(file));
const texts = [...new Set(files.flatMap((file) => textsIn(`src/${file}`)))].filter((text) => !SAME.has(text) && text !== "PACEY");
const slots = (text: string) => [...new Set([...text.matchAll(/\{(\w+)/g)].map(([, name]) => name))].sort();

test("semua teks layar diterjemahkan", () => {
  expect(texts.length).toBeGreaterThan(500);
  expect(texts.filter((text) => !(text in EN))).toEqual([]);
});

test("tidak ada terjemahan yatim, dan isiannya sama", () => {
  const sources = files.map((file) => readFileSync(`src/${file}`, "utf8")).join("\n");
  expect(Object.keys(EN).filter((text) => !texts.includes(text) && !sources.includes(`"${text}"`))).toEqual([]);
  expect(Object.entries(EN).filter(([text, english]) => String(slots(text)) !== String(slots(english)))).toEqual([]);
});

test("berkas yang memakai useT ditandai \"use client\": build tidak menangkapnya, halamannya baru gagal saat dibuka", () => {
  const hooks = files.filter((file) => /\buseT\(\)/.test(readFileSync(`src/${file}`, "utf8")));
  expect(hooks.length).toBeGreaterThan(20);
  expect(hooks.filter((file) => !readFileSync(`src/${file}`, "utf8").startsWith('"use client";'))).toEqual([]);
});
