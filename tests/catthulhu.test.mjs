import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { evaluateCatDice } from "../module/dice/evaluator.mjs";
import { CATTHULHU } from "../module/config.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");

function flattenKeys(obj, prefix = "") {
  const keys = new Set();
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      for (const child of flattenKeys(v, full)) keys.add(child);
    } else {
      keys.add(full);
    }
  }
  return keys;
}

async function listFiles(dir, exts) {
  const results = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      results.push(...(await listFiles(full, exts)));
    } else if (exts.some((ext) => e.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

test("system.json es válido y sus rutas principales existen", async () => {
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, "system.json"), "utf8"));
  assert.equal(manifest.id, "cats-of-catthulhu");
  assert.equal(manifest.compatibility.verified, "14");
  assert.equal(manifest.packs.length, 9);
  assert.deepEqual(Object.keys(manifest.documentTypes.Actor), ["gato", "perro", "furia", "criatura"]);
  assert.deepEqual(Object.keys(manifest.documentTypes.Item), ["arquetipo", "trasfondo", "experiencia", "glamour"]);

  for (const mod of manifest.esmodules) {
    await fs.access(path.join(ROOT, mod));
  }
  for (const css of manifest.styles) {
    await fs.access(path.join(ROOT, css));
  }
  for (const lang of manifest.languages) {
    await fs.access(path.join(ROOT, lang.path));
  }
});

test("todos los iconos y texturas 3D de Dados de Gato existen en disco", async () => {
  for (const [key, relPath] of Object.entries(CATTHULHU.ICONS)) {
    const local = relPath.replace(/^systems\/cats-of-catthulhu\//, "");
    await fs.access(path.join(ROOT, local));
    assert.ok(local.endsWith(".svg"), `Icono ${key} debería ser SVG`);
  }
  assert.equal(CATTHULHU.DICE_3D.faces.length, 6);
  assert.equal(CATTHULHU.DICE_3D.bumps.length, 6);
  for (const relPath of [...CATTHULHU.DICE_3D.faces, ...CATTHULHU.DICE_3D.bumps]) {
    const local = relPath.replace(/^systems\/cats-of-catthulhu\//, "");
    await fs.access(path.join(ROOT, local));
    assert.ok(local.endsWith(".png"), `Textura 3D debería ser PNG: ${relPath}`);
  }
});

test("cobertura 100% de claves i18n en lang/es.json y lang/en.json", async () => {
  const es = JSON.parse(await fs.readFile(path.join(ROOT, "lang", "es.json"), "utf8"));
  const en = JSON.parse(await fs.readFile(path.join(ROOT, "lang", "en.json"), "utf8"));
  const esKeys = flattenKeys(es);
  const enKeys = flattenKeys(en);

  for (const k of esKeys) {
    assert.ok(enKeys.has(k), `Falta en lang/en.json: ${k}`);
  }
  for (const k of enKeys) {
    assert.ok(esKeys.has(k), `Falta en lang/es.json: ${k}`);
  }

  const codeFiles = [
    ...(await listFiles(path.join(ROOT, "module"), [".mjs"])),
    ...(await listFiles(path.join(ROOT, "templates"), [".hbs"])),
  ];

  const keyRegex = /["'](CATTHULHU\.[A-Za-z0-9_.]+|TYPES\.(?:Actor|Item)\.[A-Za-z0-9_]+)["']/g;
  const missingEs = [];
  const missingEn = [];

  for (const file of codeFiles) {
    const src = await fs.readFile(file, "utf8");
    for (const match of src.matchAll(keyRegex)) {
      const key = match[1];
      if (!esKeys.has(key)) missingEs.push(`${path.relative(ROOT, file)} -> ${key}`);
      if (!enKeys.has(key)) missingEn.push(`${path.relative(ROOT, file)} -> ${key}`);
    }
  }

  assert.deepEqual(missingEs, [], `Claves faltantes en es.json: ${missingEs.join(", ")}`);
  assert.deepEqual(missingEn, [], `Claves faltantes en en.json: ${missingEn.join(", ")}`);
});

test("Dados de Gato: Desafíos Fácil, Normal, Difícil y GATET", () => {
  assert.equal(evaluateCatDice([3, 1], { dificultad: "facil" }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "facil" }).outcome, "fracaso");

  assert.equal(evaluateCatDice([1, 2], { dificultad: "normal" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([4, 2], { dificultad: "normal" }).outcome, "parcial");
  assert.equal(evaluateCatDice([4, 5], { dificultad: "normal" }).outcome, "exito");

  assert.equal(evaluateCatDice([4, 2], { dificultad: "dificil" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([3, 6], { dificultad: "dificil" }).outcome, "exito");

  assert.equal(evaluateCatDice([1, 2], { dificultad: "facil", esGatet: true }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "normal", esGatet: true }).outcome, "parcial");
  assert.equal(evaluateCatDice([5, 2], { dificultad: "dificil", esGatet: true }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "dificil", esGatet: true }).outcome, "fracaso");
});

test("Maldición de Culto / Tirar del mantel: fuerza dado a 1 irrefutable", () => {
  const cursed = evaluateCatDice([5, 6], { dificultad: "normal", malditoIndices: [0] });
  assert.equal(cursed.values[0], 1);
  assert.equal(cursed.values[1], 6);
  assert.equal(cursed.dice[0].maldito, true);
  assert.equal(cursed.dice[1].maldito, false);
  assert.equal(cursed.tieneMaldicion, true);
  assert.equal(cursed.outcome, "parcial");

  // Con GATET, si hay otro dado fallido no maldito, GATET mejora ese primero
  const cursedWithGatet = evaluateCatDice([5, 2], {
    dificultad: "normal",
    esGatet: true,
    malditoIndices: [0],
  });
  assert.equal(cursedWithGatet.dice[0].maldito, true);
  assert.equal(cursedWithGatet.dice[0].autoUpgraded, false);
  assert.equal(cursedWithGatet.dice[1].autoUpgraded, true);
  assert.equal(cursedWithGatet.outcome, "parcial");
});

test("Regla de los Dobles: Gatillazo, Éxito bochornoso y Medianoche", () => {
  const gatillazo = evaluateCatDice([1, 1], { dificultad: "normal" });
  assert.equal(gatillazo.special, "gatillazo");
  assert.equal(gatillazo.outcome, "fracaso");

  const bochornoso = evaluateCatDice([1, 1], { dificultad: "facil", esGatet: true });
  assert.equal(bochornoso.outcome, "exito");
  assert.equal(bochornoso.special, "exitoBochornoso");

  const medianoche = evaluateCatDice([6, 6], { dificultad: "dificil" });
  assert.equal(medianoche.special, "medianoche");
  assert.equal(medianoche.outcome, "exito");

  const disabled = evaluateCatDice([1, 1], { dificultad: "normal", ruleDoubles: false });
  assert.equal(disabled.special, null);
});

test("Desafíos Extremos, Gloria (3dG) y Regla del Silencio (MFDMTYCLC)", () => {
  const extOk = evaluateCatDice([4, 5], { dificultad: "extremo", esGatet: true });
  assert.equal(extOk.outcome, "exito");
  assert.equal(extOk.heridasSugeridas, 0);
  assert.equal(extOk.puedeChuche, false);

  const extOneFail = evaluateCatDice([5, 2], { dificultad: "extremo", esGatet: true });
  assert.equal(extOneFail.outcome, "fracaso");
  assert.equal(extOneFail.heridasSugeridas, 1);

  const extTwoFails = evaluateCatDice([1, 2], { dificultad: "extremo", esGatet: true });
  assert.equal(extTwoFails.outcome, "fracaso");
  assert.equal(extTwoFails.heridasSugeridas, 2);

  const gloria3 = evaluateCatDice([3, 4, 5], { dificultad: "extremo", esGatet: true, esGloria: true });
  assert.equal(gloria3.outcome, "exito");
  assert.equal(gloria3.heridasSugeridas, 0);

  const gloria2 = evaluateCatDice([3, 4, 2], { dificultad: "extremo", esGatet: true, esGloria: true });
  assert.equal(gloria2.outcome, "exito");
  assert.equal(gloria2.heridasSugeridas, 1);

  const gloria1 = evaluateCatDice([3, 1, 2], { dificultad: "extremo", esGatet: true, esGloria: true });
  assert.equal(gloria1.outcome, "fracaso");
  assert.equal(gloria1.heridasSugeridas, 2);

  const gloria0 = evaluateCatDice([1, 1, 1], { dificultad: "extremo", esGatet: true, esGloria: true });
  assert.equal(gloria0.outcome, "fracaso");
  assert.equal(gloria0.heridasSugeridas, 3);
  assert.equal(gloria0.special, "silencioUnos");

  const silenceSixes = evaluateCatDice([6, 6, 6], { dificultad: "extremo", esGatet: true, esGloria: true });
  assert.equal(silenceSixes.special, "silencioSeises");
});

test("Encuentro con la muerte (3dG)", () => {
  assert.equal(evaluateCatDice([3, 5, 6], { mode: "muerte" }).outcome, "exito");
  const esc = evaluateCatDice([3, 5, 1], { mode: "muerte" });
  assert.equal(esc.outcome, "parcial");
  assert.equal(esc.heridasSugeridas, 1);
  assert.equal(esc.puedeChuche, false);

  const dead = evaluateCatDice([1, 2, 5], { mode: "muerte" });
  assert.equal(dead.outcome, "muerte");
  assert.equal(dead.heridasSugeridas, 3);
});

test("Gateríos: lógica invertida para No-Gatos, Presa y Muerte Súbita", () => {
  const dogGoodForDog = evaluateCatDice([1, 2], { mode: "gaterio", esNoGato: true });
  assert.equal(dogGoodForDog.effectiveSuccesses, 2);
  assert.equal(dogGoodForDog.puedeChuche, false);

  const dogBadForDog = evaluateCatDice([4, 6], { mode: "gaterio", esNoGato: true });
  assert.equal(dogBadForDog.effectiveSuccesses, 0);

  const mouse = evaluateCatDice([2], { mode: "gaterio", esNoGato: true });
  assert.equal(mouse.effectiveSuccesses, 1);

  const sudden = evaluateCatDice([5, 1], { mode: "gaterio", esMuerteSubita: true });
  assert.equal(sudden.efectosRivalMuerteSubita, 1);
  assert.equal(sudden.puedeChuche, true);
});

test("Tiradas del Director de Gatos: Suerte y Simples Bípedos", () => {
  assert.equal(evaluateCatDice([1, 2], { mode: "suerteFallo" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([4, 1], { mode: "suerteFallo" }).outcome, "exito");
  assert.equal(evaluateCatDice([3], { mode: "suerteMenor" }).outcome, "exito");
  assert.equal(evaluateCatDice([2], { mode: "suerteMenor" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([5, 2], { mode: "suerteAciaga" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([5, 6], { mode: "bipedos" }).outcome, "exito");
  assert.equal(evaluateCatDice([5, 2], { mode: "bipedos" }).outcome, "fracaso");

  // Tirada libre XdG (gato y no-gato)
  const libre3 = evaluateCatDice([1, 4, 6], { mode: "libre" });
  assert.equal(libre3.effectiveSuccesses, 2);
  assert.equal(libre3.outcome, "exito");
  assert.equal(libre3.puedeChuche, true);

  const libreNoGato = evaluateCatDice([1, 4, 6], { mode: "libre", esNoGato: true });
  assert.equal(libreNoGato.effectiveSuccesses, 1);
  assert.equal(libreNoGato.outcome, "parcial");
  assert.equal(libreNoGato.puedeChuche, false);
});

test("Compendios fuente completos (Libros I-III) y con IDs válidos de 16 caracteres", async () => {
  const expected = {
    "arquetipos.json": 33,
    "historias-gatunas.json": 76,
    "experiencias.json": 12,
    "glamour-furia.json": 24,
    "reglas-nekonomicon.json": 6,
    "criaturas.json": 38,
    "gatoaventuras.json": 11,
    "tablas-mundos.json": 2,
    "macros.json": 9,
  };

  for (const [file, count] of Object.entries(expected)) {
    const data = JSON.parse(await fs.readFile(path.join(ROOT, "src", "packs", file), "utf8"));
    assert.equal(data.length, count, `${file} debe contener ${count} entradas`);
    const ids = new Set();
    for (const entry of data) {
      assert.equal(entry._id.length, 16, `ID inválido en ${file}: ${entry._id}`);
      assert.ok(!ids.has(entry._id), `ID duplicado en ${file}: ${entry._id}`);
      ids.add(entry._id);
      if (entry.img) {
        const local = entry.img.replace(/^systems\/cats-of-catthulhu\//, "");
        await fs.access(path.join(ROOT, local));
      }
      if (Array.isArray(entry.pages)) {
        const pIds = new Set();
        for (const p of entry.pages) {
          assert.equal(p._id.length, 16, `Page ID inválido en ${file}: ${p._id}`);
          assert.ok(!pIds.has(p._id), `Page ID duplicado en ${file}: ${p._id}`);
          pIds.add(p._id);
        }
      }
      if (Array.isArray(entry.results)) {
        const rIds = new Set();
        for (const r of entry.results) {
          assert.equal(r._id.length, 16, `Result ID inválido en ${file}: ${r._id}`);
          assert.ok(!rIds.has(r._id), `Result ID duplicado en ${file}: ${r._id}`);
          rIds.add(r._id);
        }
      }
    }
  }

  // Verificar que los 9 compendios LevelDB compilados existen en packs/
  const packNames = [
    "arquetipos",
    "historias-gatunas",
    "experiencias",
    "glamour-furia",
    "reglas-nekonomicon",
    "criaturas",
    "gatoaventuras",
    "tablas-mundos",
    "macros",
  ];
  for (const name of packNames) {
    const files = await fs.readdir(path.join(ROOT, "packs", name));
    assert.ok(files.includes("CURRENT"), `Pack LevelDB incompleto: ${name}`);
  }
});
