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
    systemVersion: "1.1.0",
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

function writeFolders(batch, foldersMap, docType) {
  for (const folderMeta of Object.values(foldersMap)) {
    const folderDoc = {
      _id: folderMeta._id,
      name: folderMeta.name,
      type: docType,
      folder: folderMeta.parent ?? null,
      sorting: folderMeta.sorting ?? "a",
      sort: folderMeta.sort,
      color: folderMeta.color,
      flags: {},
      _stats: makeStats(),
    };
    batch.put(`!folders!${folderDoc._id}`, folderDoc);
  }
}

const ARQUETIPOS_FOLDERS = {
  nekonomicon: { _id: "catFoldArcBase01", name: "El Nekonomicón (Base)", color: "#1d5c64", sort: 100000 },
  perros: { _id: "catFoldArcDog002", name: "El Libro de los Perros (Libro II)", color: "#5c5a1f", sort: 200000 },
  furia: { _id: "catFoldArcFur003", name: "Los Gatos de Furia (Libro III)", color: "#6c2848", sort: 300000 },
  lamparas: { _id: "catFoldArcLam004", name: "Lámparas de Gas y Engranajes (Libro III)", color: "#2b4d5c", sort: 400000 },
  gatosGrandes: { _id: "catFoldArcBig005", name: "Gatos Grandes (Libro III)", color: "#4d4b1b", sort: 500000 },
};

const HISTORIAS_FOLDERS = {
  "nekonomicon:Bipedólogo": { _id: "catFoldArch00001", name: "Nekonomicón — Bipedólogo", color: "#1d5c64", sort: 100000 },
  "nekonomicon:Gatillo": { _id: "catFoldArch00002", name: "Nekonomicón — Gatillo", color: "#6c2848", sort: 200000 },
  "nekonomicon:Gatóbata": { _id: "catFoldArch00003", name: "Nekonomicón — Gatóbata", color: "#1b6b63", sort: 300000 },
  "nekonomicon:Mimiado": { _id: "catFoldArch00004", name: "Nekonomicón — Mimiado", color: "#7d3559", sort: 400000 },
  "nekonomicon:Profeta Tigre": { _id: "catFoldArch00005", name: "Nekonomicón — Profeta Tigre", color: "#5c5a1f", sort: 500000 },
  catsby: { _id: "catFoldHisCat006", name: "El Gran Catsby (Tipos de Dueños)", color: "#4a4319", sort: 600000 },
  codigo: { _id: "catFoldHisCod007", name: "El Código Catthulhu (Gatábalas)", color: "#3d2148", sort: 700000 },
};

const GLAMOUR_FOLDERS = {
  invocacion: { _id: "catFoldGlamInv01", name: "Invocaciones", color: "#1d5c64", sort: 100000 },
  ritual: { _id: "catFoldGlamRit02", name: "Rituales", color: "#6c2848", sort: 200000 },
  tomo: { _id: "catFoldGlamTom03", name: "Tomos Rituales", color: "#4e233b", sort: 300000 },
};

const CRIATURAS_FOLDERS = {
  base: { _id: "catFoldCriBas001", name: "Bestiario Base (Libro I)", color: "#1d5c64", sort: 100000 },
  monstruos: { _id: "catFoldCriMon002", name: "Enemigos Monstruosos y Peligros (Libro II)", color: "#6c2848", sort: 200000 },
  bipedos: { _id: "catFoldCriBip003", name: "El Libro de los Bípedos (Libro II)", color: "#2b4d5c", sort: 300000 },
  canino: { _id: "catFoldCriCan004", name: "Bestiario Canino (Libro II)", color: "#5c5a1f", sort: 400000 },
  mundos: { _id: "catFoldCriMun005", name: "Mundos de Catthulhu (Libro III)", color: "#3d2148", sort: 500000 },
};

const REGLAS_FOLDERS = {
  libro1: { _id: "catFoldRegLib001", name: "Libro I — El Nekonomicón", color: "#1d5c64", sort: 100000 },
  libro2: { _id: "catFoldRegLib002", name: "Libro II — Unaussprechlichen Katzen", color: "#6c2848", sort: 200000 },
  libro3: { _id: "catFoldRegLib003", name: "Libro III — Mundos de Catthulhu", color: "#4a4319", sort: 300000 },
};

const AVENTURAS_FOLDERS = {
  libro2: { _id: "catFoldAdvLib001", name: "Libro II — Unaussprechlichen Katzen", color: "#6c2848", sort: 100000 },
  libro3: { _id: "catFoldAdvLib002", name: "Libro III — Mundos de Catthulhu", color: "#1d5c64", sort: 200000 },
};

async function buildItemPack(packName, { folders = null, folderResolver = null } = {}) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();

    if (folders) {
      writeFolders(batch, folders, "Item");
    }

    entries.forEach((entry, idx) => {
      const folderId = folderResolver ? folderResolver(entry, folders) : null;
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
        (folders ? ` (${Object.keys(folders).length} carpetas)` : "")
    );
  } finally {
    await db.close();
  }
}

async function buildActorPack(packName, { folders = null } = {}) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();

    if (folders) {
      writeFolders(batch, folders, "Actor");
    }

    entries.forEach((entry, idx) => {
      const folderId = folders && entry.folderKey ? (folders[entry.folderKey]?._id ?? null) : null;
      const doc = {
        _id: entry._id,
        name: entry.name,
        type: entry.type,
        img: entry.img,
        system: entry.system,
        prototypeToken: {
          name: entry.name,
          actorLink: ["gato", "perro", "furia"].includes(entry.type),
          disposition: ["gato", "perro", "furia"].includes(entry.type) ? 1 : -1,
          texture: { src: entry.img },
          bar1: { attribute: "heridas" },
        },
        items: [],
        effects: [],
        folder: folderId,
        sort: (idx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!actors!${doc._id}`, doc);
    });
    await batch.write();
    console.log(
      `Compilado pack Actor "${packName}": ${entries.length} documentos` +
        (folders ? ` (${Object.keys(folders).length} carpetas)` : "")
    );
  } finally {
    await db.close();
  }
}

async function buildJournalPack(packName, { folders = null } = {}) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();
    let totalPages = 0;

    if (folders) {
      writeFolders(batch, folders, "JournalEntry");
    }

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

      const folderId = folders && entry.folderKey ? (folders[entry.folderKey]?._id ?? null) : null;
      const journalDoc = {
        _id: entry._id,
        name: entry.name,
        pages: pageIds,
        folder: folderId,
        categories: [],
        sort: (jIdx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!journal!${entry._id}`, journalDoc);
    });

    await batch.write();
    console.log(
      `Compilado pack JournalEntry "${packName}": ${entries.length} diarios (${totalPages} páginas)`
    );
  } finally {
    await db.close();
  }
}

async function buildRollTablePack(packName) {
  const db = await openFreshPack(packName);
  if (!db) return;
  try {
    const entries = JSON.parse(await fs.readFile(path.join(SRC_DIR, `${packName}.json`), "utf8"));
    const batch = db.batch();
    let totalResults = 0;

    entries.forEach((entry, idx) => {
      const resultIds = [];
      entry.results.forEach((res) => {
        resultIds.push(res._id);
        totalResults++;
        const resDoc = {
          _id: res._id,
          type: "text",
          text: res.text,
          img: res.img ?? entry.img,
          documentCollection: "",
          documentId: null,
          weight: res.weight ?? 1,
          range: res.range,
          drawn: false,
          flags: {},
          _stats: makeStats(),
        };
        batch.put(`!tables.results!${entry._id}.${res._id}`, resDoc);
      });

      const tableDoc = {
        _id: entry._id,
        name: entry.name,
        img: entry.img,
        description: entry.description ?? "",
        results: resultIds,
        formula: entry.formula,
        replacement: entry.replacement ?? true,
        displayRoll: entry.displayRoll ?? true,
        folder: null,
        sort: (idx + 1) * 100000,
        ownership: { default: 0 },
        flags: {},
        _stats: makeStats(),
      };
      batch.put(`!tables!${entry._id}`, tableDoc);
    });

    await batch.write();
    console.log(
      `Compilado pack RollTable "${packName}": ${entries.length} tablas (${totalResults} resultados)`
    );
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

await buildItemPack("arquetipos", {
  folders: ARQUETIPOS_FOLDERS,
  folderResolver: (entry, folders) => folders[entry.system?.ambientacion ?? "nekonomicon"]?._id ?? null,
});

await buildItemPack("historias-gatunas", {
  folders: HISTORIAS_FOLDERS,
  folderResolver: (entry, folders) => {
    const amb = entry.system?.ambientacion ?? "nekonomicon";
    if (amb === "nekonomicon") {
      return folders[`nekonomicon:${entry.system?.arquetipoSugerido}`]?._id ?? null;
    }
    return folders[amb]?._id ?? null;
  },
});

await buildItemPack("experiencias");

await buildItemPack("glamour-furia", {
  folders: GLAMOUR_FOLDERS,
  folderResolver: (entry, folders) => folders[entry.system?.tipo ?? "invocacion"]?._id ?? null,
});

await buildJournalPack("reglas-nekonomicon", { folders: REGLAS_FOLDERS });
await buildActorPack("criaturas", { folders: CRIATURAS_FOLDERS });
await buildJournalPack("gatoaventuras", { folders: AVENTURAS_FOLDERS });
await buildRollTablePack("tablas-mundos");
await buildMacroPack("macros");
