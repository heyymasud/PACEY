// FR-ONB-02: setiap kalimat server yang sampai ke pengguna punya padanan bahasa Inggris, dengan isian yang sama.
import { readdirSync, readFileSync } from "node:fs";
import ts from "typescript";
import { expect, test } from "vitest";
import { EN } from "./en";
import { runInLanguage, t } from "./index";

/** Tidak tampil ke pengguna: prompt, pemeriksa kalimat AI, umpan balik untuk AI, dan alat uji. */
const SKIPPED = /\.test\.|test-(?:fetch|forecast)|^server\/(?:ai|i18n|db|config|health|admin)\/|program-(?:validate|constraints)\.ts|red-flag\.ts|chat-wish\.ts|intervals\/errors\.ts|auth\/index\.ts/;
/** Kategori dan kata yang dicocokkan, bukan kalimat. */
const SAME = new Set(["Tempo", "Interval"]);

function textsIn(path: string): string[] {
  const texts: string[] = [];
  const visit = (node: ts.Node, inT: boolean): void => {
    if (ts.isImportDeclaration(node) || ts.isLiteralTypeNode(node) || ts.isTaggedTemplateExpression(node)) return;
    if (ts.isNewExpression(node) && /^(?:Error|RegExp|AiInvalidOutputError|z\.)/.test(node.expression.getText())) return;
    if (ts.isCallExpression(node) && /^logger\.|\bIntl\b/.test(node.expression.getText())) return;
    if (ts.isStringLiteralLike(node) && (inT || /^(?:[A-Z][a-z]|PACEY |intervals\.icu )[^=]* [^=]*$/.test(node.text))) texts.push(node.text);
    if (ts.isTemplateExpression(node) && /^[A-Z][a-z]+ [a-z]/.test(node.head.text)) texts.push(node.getText()); // kalimat berisian harus lewat t()
    const next = (ts.isCallExpression(node) && node.expression.getText() === "t") || (inT && ts.isConditionalExpression(node));
    ts.forEachChild(node, (child) => visit(child, next && !(ts.isConditionalExpression(node) && child === node.condition)));
  };
  visit(ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true), false);
  return texts;
}

const files = ["server", "src/_app/api-routes"].flatMap((root) => readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => `${root}/${file.replaceAll("\\", "/")}`)).filter((file) => file.endsWith(".ts") && !SKIPPED.test(file));
const texts = [...new Set(files.flatMap(textsIn))].filter((text) => !SAME.has(text));
const slots = (text: string) => [...new Set([...text.matchAll(/\{(\w+)/g)].map(([, name]) => name))].sort();

test("semua kalimat server diterjemahkan", () => {
  expect(texts.length).toBeGreaterThan(150);
  expect(texts.filter((text) => !(text in EN))).toEqual([]);
});

test("tidak ada terjemahan yatim, dan isiannya sama", () => {
  const sources = files.map((file) => readFileSync(file, "utf8")).join("\n");
  expect(Object.keys(EN).filter((text) => !BMKG.has(text) && !texts.includes(text) && !sources.includes(`"${text}"`))).toEqual([]);
  expect(Object.entries(EN).filter(([text, english]) => String(slots(text)) !== String(slots(english)))).toEqual([]);
});

/** Istilah cuaca BMKG, datang dari luar. */
const BMKG = new Set(["Cerah", "Cerah Berawan", "Berawan", "Berawan Tebal", "Udara Kabur", "Asap", "Kabut", "Hujan Ringan", "Hujan Sedang", "Hujan Lebat", "Hujan Petir", "Badai Petir"]);

test("bahasa mengikuti permintaannya, juga setelah menunggu", async () => {
  const read = async () => { await Promise.resolve(); return t("Hujan"); };
  expect(await Promise.all([runInLanguage("en", read), runInLanguage("id", read), read()])).toEqual(["Rain", "Hujan", "Hujan"]);
});
