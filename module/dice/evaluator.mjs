/**
 * Evaluador puro y determinista de Dados de Gato (dG) según El Nekonomicón,
 * Unaussprechlichen Katzen (Libro II) y Mundos de Catthulhu (Libro III).
 * Sin dependencias de Foundry para permitir pruebas unitarias completas.
 */

export function isHappyFace(value) {
  return Number(value) >= 3;
}

/**
 * Evalúa una tirada de Dados de Gato en cualquiera de los modos del manual.
 *
 * @param {number[]} values - Resultados numéricos de cada dG (1..6)
 * @param {object} options
 * @param {"desafio"|"gaterio"|"muerte"|"percepcion"|"suerteFallo"|"suerteMenor"|"suerteAciaga"|"bipedos"} [options.mode="desafio"]
 * @param {"facil"|"normal"|"dificil"|"extremo"} [options.dificultad="normal"]
 * @param {boolean} [options.esGatet=false]
 * @param {boolean} [options.esGloria=false]
 * @param {boolean} [options.esMuerteSubita=false]
 * @param {boolean} [options.esNoGato=false]
 * @param {boolean} [options.exitoAuto=false]
 * @param {number[]} [options.malditoIndices=[]] - Índices forzados a 1 irrefutable (Maldición de Culto / Tirar del mantel)
 * @param {boolean} [options.ruleDoubles=true]
 * @param {boolean} [options.ruleSilence=true]
 */
export function evaluateCatDice(values, options = {}) {
  const {
    mode = "desafio",
    dificultad = "normal",
    esGatet = false,
    esGloria = false,
    esMuerteSubita = false,
    esNoGato = false,
    exitoAuto = false,
    malditoIndices = [],
    ruleDoubles = true,
    ruleSilence = true,
  } = options;

  const cursedSet = new Set((malditoIndices ?? []).map((n) => Number(n)));

  const cleanValues = values.map((v, idx) =>
    cursedSet.has(idx) ? 1 : Math.max(1, Math.min(6, Number(v) || 1))
  );
  const happyCount = cleanValues.filter((v) => v >= 3).length;
  const sadCount = cleanValues.length - happyCount;

  // Para no-gatos, 1-2 (Gatito Triste) es éxito del rival (malo para gatos),
  // y 3-6 (Gatito Feliz) es fallo del rival (bueno para gatos).
  const rawSuccesses = esNoGato ? sadCount : happyCount;
  const rawFailures = esNoGato ? happyCount : sadCount;

  // Caras individuales con bandera de si cuentan como éxito para quien tira
  const dice = cleanValues.map((val, idx) => {
    const isHappy = val >= 3;
    const isSuccessForRoller = esNoGato ? !isHappy : isHappy;
    const maldito = cursedSet.has(idx);
    return {
      index: idx,
      value: val,
      isHappy,
      isSuccess: isSuccessForRoller,
      autoUpgraded: false,
      maldito,
    };
  });

  // Regla de los Dobles (2dG) y Regla del Silencio MFDMTYCLC (3dG)
  let special = null;
  if (cleanValues.length === 2 && ruleDoubles) {
    if (cleanValues[0] === 1 && cleanValues[1] === 1) {
      special = "gatillazo";
    } else if (cleanValues[0] === 6 && cleanValues[1] === 6) {
      special = "medianoche";
    }
  } else if (cleanValues.length === 3 && ruleSilence) {
    if (cleanValues.every((v) => v === 1)) {
      special = "silencioUnos";
    } else if (cleanValues.every((v) => v === 6)) {
      special = "silencioSeises";
    }
  }

  let effectiveSuccesses = rawSuccesses;
  let autoSuccessApplied = false;
  let outcome = "fracaso";
  let heridasSugeridas = 0;
  let efectosRivalMuerteSubita = 0;
  let puedeChuche = false;

  const findUpgradeableFail = () =>
    dice.find((d) => !d.isSuccess && !d.maldito) ?? dice.find((d) => !d.isSuccess);

  if (mode === "desafio") {
    if (dificultad === "extremo") {
      // Desafío Extremo: no aplica éxito automático de GATET ni Chuches.
      // Cada fallo produce 1 herida. Con Gloria (3dG) se necesitan 2 éxitos.
      effectiveSuccesses = rawSuccesses;
      outcome = effectiveSuccesses >= 2 ? "exito" : "fracaso";
      heridasSugeridas = rawFailures;
      puedeChuche = false;
    } else {
      // Fácil / Normal / Difícil: GATET convierte un dado fallido en éxito automático
      if (esGatet) {
        const failedDie = findUpgradeableFail();
        if (failedDie) {
          failedDie.autoUpgraded = true;
          effectiveSuccesses = rawSuccesses + 1;
        } else {
          effectiveSuccesses = rawSuccesses;
        }
        autoSuccessApplied = true;
      }

      if (dificultad === "facil") {
        outcome = effectiveSuccesses >= 1 ? "exito" : "fracaso";
        if (special === "gatillazo" && esGatet) {
          special = "exitoBochornoso";
        }
      } else if (dificultad === "normal") {
        if (effectiveSuccesses >= 2) outcome = "exito";
        else if (effectiveSuccesses === 1) outcome = "parcial";
        else outcome = "fracaso";
      } else if (dificultad === "dificil") {
        outcome = effectiveSuccesses >= 2 ? "exito" : "fracaso";
      }

      puedeChuche = true;
    }
  } else if (mode === "muerte") {
    // Encuentro con la muerte (3dG, gasta 1 vida, sin Chuches)
    effectiveSuccesses = rawSuccesses;
    if (effectiveSuccesses >= 3) {
      outcome = "exito";
      heridasSugeridas = 0;
    } else if (effectiveSuccesses === 2) {
      outcome = "parcial";
      heridasSugeridas = 1;
    } else {
      outcome = "muerte";
      heridasSugeridas = 3;
    }
    puedeChuche = false;
  } else if (mode === "gaterio") {
    const hasAuto = Boolean(esGatet || exitoAuto);
    if (hasAuto) {
      const failedDie = findUpgradeableFail();
      if (failedDie) {
        failedDie.autoUpgraded = true;
        effectiveSuccesses = rawSuccesses + 1;
      } else {
        effectiveSuccesses = rawSuccesses;
      }
      autoSuccessApplied = true;
    }
    outcome = effectiveSuccesses >= 2 ? "exito" : effectiveSuccesses === 1 ? "parcial" : "fracaso";
    if (esMuerteSubita && !esNoGato) {
      efectosRivalMuerteSubita = rawFailures;
    }
    puedeChuche = !esNoGato;
  } else if (mode === "percepcion") {
    effectiveSuccesses = rawSuccesses;
    if (effectiveSuccesses >= 2) outcome = "exito";
    else if (effectiveSuccesses === 1) outcome = "parcial";
    else outcome = "fracaso";
    puedeChuche = true;
  } else if (mode === "suerteFallo") {
    effectiveSuccesses = rawSuccesses;
    outcome = effectiveSuccesses >= 1 ? "exito" : "fracaso";
    puedeChuche = false;
  } else if (mode === "suerteMenor") {
    effectiveSuccesses = rawSuccesses;
    outcome = effectiveSuccesses >= 1 ? "exito" : "fracaso";
    puedeChuche = false;
  } else if (mode === "suerteAciaga" || mode === "bipedos") {
    effectiveSuccesses = rawSuccesses;
    outcome = effectiveSuccesses >= 2 ? "exito" : "fracaso";
    puedeChuche = false;
  } else if (mode === "libre") {
    const hasAuto = Boolean(esGatet || exitoAuto);
    if (hasAuto) {
      const failedDie = findUpgradeableFail();
      if (failedDie) {
        failedDie.autoUpgraded = true;
        effectiveSuccesses = rawSuccesses + 1;
      } else {
        effectiveSuccesses = rawSuccesses;
      }
      autoSuccessApplied = true;
    }
    outcome = effectiveSuccesses >= 2 ? "exito" : effectiveSuccesses === 1 ? "parcial" : "fracaso";
    puedeChuche = !esNoGato;
  }

  return {
    mode,
    dificultad,
    esGatet,
    esGloria,
    esMuerteSubita,
    esNoGato,
    autoSuccessApplied,
    malditoIndices: Array.from(cursedSet),
    tieneMaldicion: cursedSet.size > 0,
    dice,
    values: cleanValues,
    happyCount,
    sadCount,
    rawSuccesses,
    rawFailures,
    effectiveSuccesses,
    outcome,
    special,
    heridasSugeridas,
    efectosRivalMuerteSubita,
    puedeChuche,
  };
}
