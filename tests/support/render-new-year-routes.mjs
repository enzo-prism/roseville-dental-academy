// Child-process renderer for tests/new-year-rendered.spec.ts.
// Usage: node --conditions=react-server tests/support/render-new-year-routes.mjs '<snapshot json>'
// Compiles the New Year route modules with Next's SWC transform, renders them
// with react-dom/server under the given schedule override, and prints the HTML
// surfaces plus the Front Office metadata as JSON.
import fs from "node:fs";
import Module, { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const require = createRequire(path.join(root, "package.json"));
const swc = require("next/dist/build/swc");

const exts = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".cjs", ".json"];
function resolveFile(base) {
  if (fs.existsSync(base) && fs.statSync(base).isFile()) return base;
  for (const ext of exts) if (fs.existsSync(base + ext)) return base + ext;
  for (const ext of exts) {
    const index = path.join(base, `index${ext}`);
    if (fs.existsSync(index)) return index;
  }
  throw new Error(`cannot resolve ${base}`);
}

for (const ext of [".css", ".scss", ".png", ".jpg", ".jpeg", ".svg", ".webp"]) {
  Module._extensions[ext] = (module) => {
    module.exports = { __esModule: true, default: {} };
  };
}
for (const ext of [".tsx", ".ts", ".jsx"]) {
  Module._extensions[ext] = (module, filename) => {
    const out = swc.transformSync(fs.readFileSync(filename, "utf8"), {
      filename,
      jsc: {
        parser: { syntax: "typescript", tsx: filename.endsWith("x") },
        target: "es2022",
        transform: { react: { runtime: "automatic" } },
      },
      module: { type: "commonjs" },
      sourceMaps: false,
    });
    module._compile(out.code, filename);
  };
}
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request.startsWith("@/")) return resolveFile(path.join(root, request.slice(2)));
  return originalResolve.call(this, request, ...rest);
};

globalThis.__RDA_COURSE_SCHEDULE__ = JSON.parse(process.argv[2]);

const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const hub = require(path.join(root, "app/new-year-new-career/page.tsx"));
const frontOffice = require(path.join(root, "app/new-year-new-career/front-office/page.tsx"));
const guide = require(path.join(root, "app/resources/[slug]/page.tsx"));

const guideElement = await guide.default({
  params: Promise.resolve({ slug: "new-year-new-career-dental-career-2027" }),
});
const result = {
  hub: renderToStaticMarkup(React.createElement(hub.default)),
  frontOffice: renderToStaticMarkup(React.createElement(frontOffice.default)),
  guide: renderToStaticMarkup(guideElement),
  frontOfficeMetadata: await frontOffice.generateMetadata(),
};
process.stdout.write(`__SURFACES__${JSON.stringify(result)}`);
