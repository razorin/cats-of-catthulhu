import { CATTHULHU } from "../config.mjs";
import { getSetting } from "../settings.mjs";
import { evaluateCatDice } from "./evaluator.mjs";
import { CatthulhuChat } from "./chat.mjs";

/**
 * Motor de tiradas de Cats of Catthulhu (Gatos, Perros, Gatos de Furia y Criaturas).
 */
export class CatthulhuRoller {
  /**
   * Ejecuta una tirada de Dados de Gato (dG) y publica la tarjeta en el chat.
   */
  static async roll({
    actor = null,
    mode = "desafio",
    dificultad = "normal",
    diceCount: diceCountOverride = null,
    esGatet = false,
    esGloria = false,
    esMuerteSubita = false,
    esPresa = false,
    esMaldito = false,
    esNoGato: esNoGatoOverride = null,
    exitoAuto = false,
    motivo = "",
    secret = false,
    gastarVidaAuto = false,
  } = {}) {
    if (actor?.isPlayableCharacter && actor.system.sinVidas) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CatDeceased"));
      return null;
    }

    const esNoGato =
      typeof esNoGatoOverride === "boolean"
        ? esNoGatoOverride
        : actor?.type === "criatura" && actor.system.usaLogicaInvertida;
    const ruleDoubles = getSetting("ruleDoubles", true);
    const ruleSilence = getSetting("ruleSilence", true);

    let diceCount = 2;
    if (diceCountOverride !== null && Number.isFinite(Number(diceCountOverride))) {
      diceCount = Math.max(1, Math.min(6, Math.trunc(Number(diceCountOverride))));
    } else if (mode === "suerteMenor") diceCount = 1;
    else if (mode === "muerte") diceCount = 3;
    else if (mode === "desafio" && dificultad === "extremo" && esGloria) diceCount = 3;
    else if (mode === "gaterio" && esPresa) diceCount = 1;

    if (gastarVidaAuto && actor?.hasSevenLives) {
      const ok = await actor.gastarVida(1);
      if (!ok) return null;
    }

    const formula = `${diceCount}dg`;
    const roll = new Roll(formula);
    await roll.evaluate();

    const values = roll.dice[0]?.results?.map((r) => r.result) ?? [];
    const malditoIndices = esMaldito && values.length > 0 ? [0] : [];

    const evaluation = evaluateCatDice(values, {
      mode,
      dificultad,
      esGatet,
      esGloria,
      esMuerteSubita,
      esNoGato,
      exitoAuto,
      malditoIndices,
      ruleDoubles,
      ruleSilence,
    });

    return CatthulhuChat.postRollCard({
      actor,
      roll,
      evaluation,
      motivo,
      secret,
      rerolledIndices: [],
    });
  }

  /**
   * Repite un único dado de una tarjeta existente gastando 1 Chuche.
   */
  static async rerollDieWithChuche(message, dieIndex) {
    const flag = message.getFlag(CATTHULHU.SYSTEM_ID, "rollState");
    if (!flag) return null;

    if (!flag.evaluation?.puedeChuche) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.NoChucheExtreme"));
      return null;
    }

    const malditoIndices = flag.options?.malditoIndices ?? flag.evaluation?.malditoIndices ?? [];
    if (malditoIndices.includes(dieIndex)) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CursedDieLocked"));
      return null;
    }

    const actor = flag.actorUuid ? await fromUuid(flag.actorUuid) : null;
    if (!actor || !actor.isPlayableCharacter) return null;

    if (!actor.isOwner && !game.user.isGM) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.NotOwner"));
      return null;
    }

    const spent = await actor.gastarChuche(1);
    if (!spent) return null;

    const reroll = new Roll("1dg");
    await reroll.evaluate();
    if (game.dice3d) {
      await game.dice3d.showForRoll(reroll, game.user, true);
    }
    const newValue = reroll.dice[0]?.results?.[0]?.result ?? 3;
    const oldValue = flag.values[dieIndex];

    const updatedValues = [...flag.values];
    updatedValues[dieIndex] = newValue;

    const rerolledIndices = Array.from(new Set([...(flag.rerolledIndices ?? []), dieIndex]));
    const rerollHistory = [
      ...(flag.rerollHistory ?? []),
      { dieIndex, oldValue, newValue },
    ];

    const evaluation = evaluateCatDice(updatedValues, {
      mode: flag.options.mode,
      dificultad: flag.options.dificultad,
      esGatet: flag.options.esGatet,
      esGloria: flag.options.esGloria,
      esMuerteSubita: flag.options.esMuerteSubita,
      esNoGato: flag.options.esNoGato,
      exitoAuto: flag.options.exitoAuto,
      malditoIndices,
      ruleDoubles: getSetting("ruleDoubles", true),
      ruleSilence: getSetting("ruleSilence", true),
    });

    await CatthulhuChat.updateRollCard(message, {
      actor,
      evaluation,
      motivo: flag.motivo,
      rerolledIndices,
      rerollHistory,
      options: { ...flag.options, malditoIndices },
    });

    return evaluation;
  }

  /**
   * Resuelve un Destello de Gloria (pág. 20): éxito espectacular automático (Medianoche),
   * el gato sacrifica todas sus vidas restantes y muere heroicamente.
   */
  static async blazeOfGlory(actor, motivo = "") {
    if (!actor || !actor.hasSevenLives) return null;
    if (actor.system.sinVidas) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CatDeceased"));
      return null;
    }
    await actor.activarDestelloGloria();
    return CatthulhuChat.postBlazeOfGloryCard({ actor, motivo });
  }
}
