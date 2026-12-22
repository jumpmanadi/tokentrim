import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { stripTypeScriptTypes } from "node:module";

mkdirSync("dist", { recursive: true });
for (const name of ["app", "engine", "models", "intake"]) {
  const js = stripTypeScriptTypes(readFileSync(`src/${name}.ts`, "utf8"))
    .replace(/(from "\.\/\w+)\.ts"/g, '$1.js"');
  writeFileSync(`dist/${name}.js`, js);
}
copyFileSync("web/index.html", "dist/index.html");
copyFileSync("web/robots.txt", "dist/robots.txt");
