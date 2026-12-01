import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const FOUNDRY_CLASSIC_LEVEL =
  "C:/Program Files/Foundry Virtual Tabletop/resources/app/node_modules/classic-level/index.js";

const { ClassicLevel } = await import(pathToFileURL(FOUNDRY_CLASSIC_LEVEL).href);

const ROOT = path.resolve(import.meta.dirname, "..");
const SRC_DIR = path.join(ROOT, "src", "packs");
const OUT_DIR = path.join(ROOT, "packs");

function makeStats() {
  const now = Date.now();
  return {
    systemId: "cats-of-catthulhu",
    systemVersion: "1.0.0",
    coreVersion: "14.350",
    createdTime: now,
    modifiedTime: now,
    lastModifiedBy: "catthulhuBuild01",
  };
}

async function openFreshPack(packName) {
  const outDir = path.join(OUT_DIR, packName);
  await fs.mkdir(outDir, { recursive: true });
  const db = new ClassicLevel(outDir, {
    keyEncoding: "utf8",
    valueEncoding: "json",
  });
  try {
    await db.open();
  } catch (err) {
    if (
      err?.code === "EBUSY" ||
      err?.code === "EPERM" ||
      err?.code === "LEVEL_LOCKED" ||
      err?.cause?.code === "LEVEL_LOCKED"
    ) {
      console.warn(`[AVISO] El compendio "${packName}" está bloqueado por Foundry en ejecución; se omite.`);
      return null;
    }
    throw err;
  }
  await db.clear();
  return db;
}

const HISTORIAS_FOLDERS = {
  "Bipedólogo": { _id: "catFoldArch00001", name: "Bipedólogo", color: "#1d5c64", sort: 100000 },
  "Gatillo": { _id: "catFoldArch00002", name: "Gatillo", color: "#6c2848", sort: 200000 },
  "Gatóbata": { _id: "catFoldArch00003", name: "Gatóbata", color: "#1b6b63", sort: 300000 },
  "Mimiado": { _id: "catFoldArch00004", name: "Mimiado", color: "#7d3559", sort: 400000 },
  "Profeta Tigre": { _id: "catFoldArch00005", name: "Profeta Tigre", color: "#5c5a1f", sort: 500000 },
};

async function buildItemPack(packName, { groupByArchetype = false } = {}) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();

    if (groupByArchetype) {
      for (const folderMeta of Object.values(HISTORIAS_FOLDERS)) {
        const folderDoc = {
          _id: folderMeta._id,
          name: folderMeta.name,
          type: "Item",
          folder: null,
          sorting: "a",
          sort: folderMeta.sort,
          color: folderMeta.color,
          flags: {},
          _stats: makeStats(),
        };
        batch.put(`!folders!${folderDoc._id}`, folderDoc);
      }
    }

    entries.forEach((entry, idx) => {
      const folderId = groupByArchetype
        ? (HISTORIAS_FOLDERS[entry.system?.arquetipoSugerido]?._id ?? null)
        : null;
      const doc = {
        _id: entry._id,
        name: entry.name,
        type: entry.type,
        img: entry.img,
        system: entry.system,
        effects: [],
        folder: folderId,
        sort: (idx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!items!${doc._id}`, doc);
    });
    await batch.write();
    console.log(
      `Compilado pack Item "${packName}": ${entries.length} documentos` +
        (groupByArchetype ? ` (en ${Object.keys(HISTORIAS_FOLDERS).length} carpetas por Arquetipo)` : "")
    );
  } finally {
    await db.close();
  }
}

async function buildActorPack(packName) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();
    entries.forEach((entry, idx) => {
      const doc = {
        _id: entry._id,
        name: entry.name,
        type: entry.type,
        img: entry.img,
        system: entry.system,
        prototypeToken: {
          name: entry.name,
          actorLink: entry.type === "gato",
          disposition: entry.type === "gato" ? 1 : -1,
          texture: { src: entry.img },
          bar1: { attribute: "heridas" },
        },
        items: [],
        effects: [],
        folder: null,
        sort: (idx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!actors!${doc._id}`, doc);
    });
    await batch.write();
    console.log(`Compilado pack Actor "${packName}": ${entries.length} documentos`);
  } finally {
    await db.close();
  }
}

async function buildJournalPack(packName) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();
    let totalPages = 0;

    entries.forEach((entry, jIdx) => {
      const pageIds = [];
      entry.pages.forEach((page, pIdx) => {
        pageIds.push(page._id);
        totalPages++;
        const pageDoc = {
          _id: page._id,
          name: page.name,
          type: page.type ?? "text",
          title: page.title ?? { show: true, level: 1 },
          image: {},
          text: page.text,
          video: { controls: true, volume: 0.5 },
          src: null,
          system: {},
          sort: (pIdx + 1) * 100000,
          ownership: { default: -1 },
          flags: {},
          _stats: makeStats(),
        };
        batch.put(`!journal.pages!${entry._id}.${page._id}`, pageDoc);
      });

      const journalDoc = {
        _id: entry._id,
        name: entry.name,
        pages: pageIds,
        folder: null,
        categories: [],
        sort: (jIdx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!journal!${entry._id}`, journalDoc);
    });

    await batch.write();
    console.log(`Compilado pack JournalEntry "${packName}": ${entries.length} diarios (${totalPages} páginas)`);
  } finally {
    await db.close();
  }
}

async function buildMacroPack(packName) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();
    entries.forEach((entry, idx) => {
      const doc = {
        _id: entry._id,
        name: entry.name,
        type: entry.type ?? "script",
        author: "catthulhuBuild01",
        img: entry.img,
        scope: entry.scope ?? "global",
        command: entry.command,
        folder: null,
        sort: (idx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!macros!${doc._id}`, doc);
    });
    await batch.write();
    console.log(`Compilado pack Macro "${packName}": ${entries.length} macros`);
  } finally {
    await db.close();
  }
}

await buildItemPack("arquetipos");
await buildItemPack("historias-gatunas", { groupByArchetype: true });
await buildItemPack("experiencias");
await buildJournalPack("reglas-nekonomicon");
await buildActorPack("criaturas");
await buildMacroPack("macros");
