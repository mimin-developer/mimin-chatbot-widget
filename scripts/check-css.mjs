// Memeriksa CSS hasil build: (a) class versi 1.0.18 tidak hilang, karena script lama memuat CSS
// terbaru; (b) tidak ada gaya dasar yang mengenai elemen situs pelanggan.
import { readFileSync } from "node:fs";
import postcss from "postcss";

const built = readFileSync("dist/chat-widget.css", "utf8");
const baseline = readFileSync("legacy/chat-widget-1.0.18.css", "utf8");

const classes = (css) => new Set(css.match(/\.mimin\\:(?:\\.|[\w-])+/g) ?? []);
const current = classes(built);
const missing = [...classes(baseline)].filter((name) => !current.has(name));

const scoped = (selector) =>
  selector.includes("#mimin-widget-container") || selector.includes('class*="mimin:"') || /\.[a-zA-Z_-]/.test(selector);

const leaks = [];
postcss.parse(built).walkRules((rule) => {
  for (let node = rule; node && node.type !== "root"; node = node.parent) {
    if (node.type === "atrule" && /keyframes$/.test(node.name)) return;
    if (node.type === "rule" && node !== rule && node.selectors.every(scoped)) return;
  }
  const onlyVariables = rule.nodes.every((n) => n.type !== "decl" || n.prop.startsWith("--"));
  if (onlyVariables) return;
  leaks.push(...rule.selectors.filter((s) => !scoped(s)));
});

if (missing.length) console.error(`Class versi 1.0.18 hilang (${missing.length}):`, missing.slice(0, 10));
if (leaks.length) console.error(`Gaya dasar bocor (${leaks.length}):`, [...new Set(leaks)].slice(0, 15));
if (missing.length || leaks.length) process.exit(1);
console.log("check:css ok");
