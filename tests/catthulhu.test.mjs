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
  assert.equal(manifest.packs.length, 6);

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
  // Fácil: 1 éxito basta
  assert.equal(evaluateCatDice([3, 1], { dificultad: "facil" }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "facil" }).outcome, "fracaso");

  // Normal: 0 fracaso, 1 parcial, 2 éxito
  assert.equal(evaluateCatDice([1, 2], { dificultad: "normal" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([4, 2], { dificultad: "normal" }).outcome, "parcial");
  assert.equal(evaluateCatDice([4, 5], { dificultad: "normal" }).outcome, "exito");

  // Difícil: requiere 2 éxitos
  assert.equal(evaluateCatDice([4, 2], { dificultad: "dificil" }).outcome, "fracaso");
  assert.equal(evaluateCatDice([3, 6], { dificultad: "dificil" }).outcome, "exito");

  // GATET otorga 1 éxito automático en Fácil/Normal/Difícil
  assert.equal(evaluateCatDice([1, 2], { dificultad: "facil", esGatet: true }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "normal", esGatet: true }).outcome, "parcial");
  assert.equal(evaluateCatDice([5, 2], { dificultad: "dificil", esGatet: true }).outcome, "exito");
  assert.equal(evaluateCatDice([1, 2], { dificultad: "dificil", esGatet: true }).outcome, "fracaso");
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
  // Extremo 2dG: GATET NO da éxito automático, sin Chuches, cada fallo = 1 herida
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

  // Gloria 3dG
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
  // No-Gato: 1-2 es éxito enemigo, 3-6 es fallo enemigo (bueno para gatos)
  const dogGoodForDog = evaluateCatDice([1, 2], { mode: "gaterio", esNoGato: true });
  assert.equal(dogGoodForDog.effectiveSuccesses, 2);
  assert.equal(dogGoodForDog.puedeChuche, false);

  const dogBadForDog = evaluateCatDice([4, 6], { mode: "gaterio", esNoGato: true });
  assert.equal(dogBadForDog.effectiveSuccesses, 0);

  // Presa 1dG
  const mouse = evaluateCatDice([2], { mode: "gaterio", esNoGato: true });
  assert.equal(mouse.effectiveSuccesses, 1);

  // Muerte súbita para Gato: cada fallo da 1 efecto al rival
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
});

test("Compendios fuente completos y con IDs válidos de 16 caracteres", async () => {
  const expected = {
    "arquetipos.json": 5,
    "historias-gatunas.json": 30,
    "experiencias.json": 7,
    "reglas-nekonomicon.json": 1,
    "criaturas.json": 8,
    "macros.json": 6,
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
    }
  }

  const journal = JSON.parse(
    await fs.readFile(path.join(ROOT, "src", "packs", "reglas-nekonomicon.json"), "utf8")
  );
  assert.equal(journal[0].pages.length, 6);

  // Verificar que los 6 compendios LevelDB compilados existen en packs/
  const packNames = [
    "arquetipos",
    "historias-gatunas",
    "experiencias",
    "reglas-nekonomicon",
    "criaturas",
    "macros",
  ];
  for (const name of packNames) {
    const files = await fs.readdir(path.join(ROOT, "packs", name));
    assert.ok(files.includes("CURRENT"), `Pack LevelDB incompleto: ${name}`);
  }
});
