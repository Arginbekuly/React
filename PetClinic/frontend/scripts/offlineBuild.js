import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const publicAssets = [
    "index.html", "offline.html", "manifest.webmanifest",
    "icons/petclinic-192.png", "icons/petclinic-512.png", "images/hero-pets.jpg"
];

export function offlineBuild(apiUrl) {
    let base;
    return {
        name: "petclinic-offline",
        apply: "build",
        configResolved(config) {
            base = config.base;
        },
        async writeBundle({ dir }, bundle) {
            const files = [...new Set([...publicAssets, ...Object.keys(bundle)])].sort();
            const offline = resolve(dir, "offline.html");
            await writeFile(offline, (await readFile(offline, "utf8")).replace('href="./"', 'href="' + base + '"'));
            const hash = createHash("sha256").update(apiUrl);
            for (const file of [...files, "sw.js"]) {
                hash.update(file).update(await readFile(resolve(dir, file)));
            }
            const settings = { version: hash.digest("hex").slice(0, 16), apiUrl, files };
            await writeFile(resolve(dir, "precache.js"), "self.PETCLINIC_CACHE = " + JSON.stringify(settings) + ";\n");
        }
    };
}
