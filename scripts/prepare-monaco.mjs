// Bundle Monaco's supported AMD distribution with this app so users do not depend on a third-party CDN.
import {cpSync,mkdirSync,existsSync} from "node:fs";
import {resolve} from "node:path";
const source=resolve("node_modules/monaco-editor/min/vs");
if(!existsSync(source))throw new Error("Run npm ci before building the editor assets.");
mkdirSync("public/monaco",{recursive:true});
cpSync(source,resolve("public/monaco/vs"),{recursive:true});
