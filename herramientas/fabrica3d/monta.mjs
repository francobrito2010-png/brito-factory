// Compila la fábrica 3D: node herramientas/fabrica3d/monta.mjs [carpeta con node_modules de three y esbuild]
// Three.js no va dentro: se comparte con el carrusel (misma dirección), así no se descarga dos veces
import { createRequire } from "module"; import { fileURLToPath } from "url"; import path from "path";
const aqui = path.dirname(fileURLToPath(import.meta.url)), mod = path.resolve(process.argv[2] || path.join(aqui, "../../../demo-ajustes"));
const esbuild = createRequire(path.join(mod, "x.js"))("esbuild");
const r = await esbuild.build({ entryPoints: [path.join(aqui, "fabrica3d.src.js")], bundle: true, minify: true, format: "esm", legalComments: "none", nodePaths: [path.join(mod, "node_modules")], outfile: path.join(aqui, "../../lib/fabrica3d.js"), metafile: true,
  plugins: [{ name: "three", setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js", external: true })); } }] });
console.log(Object.values(r.metafile.outputs)[0].bytes + " bytes");
