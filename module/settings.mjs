import { CATTHULHU } from "./config.mjs";

/**
 * Registra los ajustes del mundo para activar/desactivar reglas opcionales y preferencias.
 */
export function registerSystemSettings() {
  const ns = CATTHULHU.SYSTEM_ID;

  game.settings.register(ns, "ruleDoubles", {
    name: "CATTHULHU.Settings.RuleDoubles.Name",
    hint: "CATTHULHU.Settings.RuleDoubles.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(ns, "ruleSilence", {
    name: "CATTHULHU.Settings.RuleSilence.Name",
    hint: "CATTHULHU.Settings.RuleSilence.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(ns, "rulePettingCure", {
    name: "CATTHULHU.Settings.RulePettingCure.Name",
    hint: "CATTHULHU.Settings.RulePettingCure.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(ns, "ruleScentMarking", {
    name: "CATTHULHU.Settings.RuleScentMarking.Name",
    hint: "CATTHULHU.Settings.RuleScentMarking.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(ns, "ruleOneThing", {
    name: "CATTHULHU.Settings.RuleOneThing.Name",
    hint: "CATTHULHU.Settings.RuleOneThing.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
  });

  game.settings.register(ns, "showDiceNumbers", {
    name: "CATTHULHU.Settings.ShowDiceNumbers.Name",
    hint: "CATTHULHU.Settings.ShowDiceNumbers.Hint",
    scope: "client",
    config: true,
    type: Boolean,
    default: true,
  });
}

/**
 * Helper seguro para leer ajustes (funciona también fuera de Foundry en tests).
 */
export function getSetting(key, fallback = true) {
  try {
    return game.settings.get(CATTHULHU.SYSTEM_ID, key);
  } catch {
    return fallback;
  }
}
