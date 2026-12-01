import { CATTHULHU } from "./config.mjs";
import { registerSystemSettings } from "./settings.mjs";
import * as dataModels from "./data/_module.mjs";
import { CatthulhuActor } from "./documents/actor.mjs";
import { CatthulhuItem } from "./documents/item.mjs";
import { createCatDieClass } from "./dice/cat-die.mjs";
import { CatthulhuRoller } from "./dice/roller.mjs";
import { CatthulhuDialogs } from "./dice/dialogs.mjs";
import { CatthulhuChat } from "./dice/chat.mjs";
import { CatthulhuGatoSheet } from "./sheets/actor-gato-sheet.mjs";
import { CatthulhuPerroSheet } from "./sheets/actor-perro-sheet.mjs";
import { CatthulhuFuriaSheet } from "./sheets/actor-furia-sheet.mjs";
import { CatthulhuCriaturaSheet } from "./sheets/actor-criatura-sheet.mjs";
import { CatthulhuItemSheet } from "./sheets/item-sheet.mjs";
import { CatthulhuGMAssistant } from "./sheets/gm-assistant.mjs";
import { registerHandlebarsHelpers } from "./helpers/handlebars.mjs";

Hooks.once("init", async () => {
  console.log("Cats of Catthulhu | Inicializando sistema nativo para Foundry VTT v14 (Libros I–III)");

  CONFIG.CATTHULHU = CATTHULHU;

  // API pública para macros y automatizaciones
  game.catthulhu = {
    CATTHULHU,
    CatthulhuActor,
    CatthulhuItem,
    CatthulhuRoller,
    CatthulhuDialogs,
    CatthulhuChat,
    CatthulhuGMAssistant,
    openGMAssistant: () => CatthulhuGMAssistant.open(),
    openFreeRoll: (actor = null) => CatthulhuDialogs.openFreeRollDialog(actor),
  };

  // Ajustes de reglas opcionales
  registerSystemSettings();

  // Dado personalizado de Gato (dG -> 2dg, 3dg, 1dg)
  const CatDie = createCatDieClass();
  CONFIG.Dice.terms.g = CatDie;

  // Document classes
  CONFIG.Actor.documentClass = CatthulhuActor;
  CONFIG.Item.documentClass = CatthulhuItem;

  // TypeDataModels nativos de Foundry v14
  CONFIG.Actor.dataModels = {
    gato: dataModels.GatoData,
    perro: dataModels.PerroData,
    furia: dataModels.FuriaData,
    criatura: dataModels.CriaturaData,
  };

  CONFIG.Item.dataModels = {
    arquetipo: dataModels.ArquetipoData,
    trasfondo: dataModels.TrasfondoData,
    experiencia: dataModels.ExperienciaData,
    glamour: dataModels.GlamourData,
  };

  // Registro de hojas ApplicationV2
  const { DocumentSheetConfig } = foundry.applications.apps;

  if (foundry.appv1?.sheets?.ActorSheet) {
    DocumentSheetConfig.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet);
  }
  if (foundry.appv1?.sheets?.ItemSheet) {
    DocumentSheetConfig.unregisterSheet(Item, "core", foundry.appv1.sheets.ItemSheet);
  }

  DocumentSheetConfig.registerSheet(Actor, CATTHULHU.SYSTEM_ID, CatthulhuGatoSheet, {
    types: ["gato"],
    makeDefault: true,
    label: "CATTHULHU.Sheet.Gato",
  });

  DocumentSheetConfig.registerSheet(Actor, CATTHULHU.SYSTEM_ID, CatthulhuPerroSheet, {
    types: ["perro"],
    makeDefault: true,
    label: "CATTHULHU.Sheet.Perro",
  });

  DocumentSheetConfig.registerSheet(Actor, CATTHULHU.SYSTEM_ID, CatthulhuFuriaSheet, {
    types: ["furia"],
    makeDefault: true,
    label: "CATTHULHU.Sheet.Furia",
  });

  DocumentSheetConfig.registerSheet(Actor, CATTHULHU.SYSTEM_ID, CatthulhuCriaturaSheet, {
    types: ["criatura"],
    makeDefault: true,
    label: "CATTHULHU.Sheet.Criatura",
  });

  DocumentSheetConfig.registerSheet(Item, CATTHULHU.SYSTEM_ID, CatthulhuItemSheet, {
    types: ["arquetipo", "trasfondo", "experiencia", "glamour"],
    makeDefault: true,
    label: "CATTHULHU.Sheet.Item",
  });

  registerHandlebarsHelpers();

  await foundry.applications.handlebars.loadTemplates([
    "systems/cats-of-catthulhu/templates/actor/gato-header.hbs",
    "systems/cats-of-catthulhu/templates/actor/gato-tabs.hbs",
    "systems/cats-of-catthulhu/templates/actor/gato-ficha.hbs",
    "systems/cats-of-catthulhu/templates/actor/gato-aventuras.hbs",
    "systems/cats-of-catthulhu/templates/actor/gato-chuleta.hbs",
    "systems/cats-of-catthulhu/templates/actor/perro-header.hbs",
    "systems/cats-of-catthulhu/templates/actor/perro-ficha.hbs",
    "systems/cats-of-catthulhu/templates/actor/perro-chuleta.hbs",
    "systems/cats-of-catthulhu/templates/actor/furia-header.hbs",
    "systems/cats-of-catthulhu/templates/actor/furia-ficha.hbs",
    "systems/cats-of-catthulhu/templates/actor/furia-corte.hbs",
    "systems/cats-of-catthulhu/templates/actor/furia-glamour.hbs",
    "systems/cats-of-catthulhu/templates/actor/furia-chuleta.hbs",
    "systems/cats-of-catthulhu/templates/actor/criatura-sheet.hbs",
    "systems/cats-of-catthulhu/templates/item/item-sheet.hbs",
    "systems/cats-of-catthulhu/templates/dialogs/challenge-roll.hbs",
    "systems/cats-of-catthulhu/templates/dialogs/scuffle-roll.hbs",
    "systems/cats-of-catthulhu/templates/dialogs/free-roll.hbs",
    "systems/cats-of-catthulhu/templates/dialogs/gm-assistant.hbs",
    "systems/cats-of-catthulhu/templates/chat/roll-card.hbs",
    "systems/cats-of-catthulhu/templates/chat/event-card.hbs",
  ]);
});

// Listeners interactivos en tarjetas de chat (Foundry v14)
Hooks.on("renderChatMessageHTML", (message, html) => {
  CatthulhuChat.bindChatListeners(message, html);
});

// Botón del Asistente del Director de Gatos en los Controles de Escena (Foundry v14 + compat v13)
Hooks.on("getSceneControlButtons", (controls) => {
  if (!game.user?.isGM) return;

  const toolDef = {
    name: "catthulhu-gm-assistant",
    title: "CATTHULHU.GM.Title",
    icon: "fas fa-cat",
    button: true,
    visible: true,
    onChange: () => CatthulhuGMAssistant.open(),
    onClick: () => CatthulhuGMAssistant.open(),
  };

  if (Array.isArray(controls)) {
    const tokenControl = controls.find((c) => c.name === "token");
    if (tokenControl?.tools && !tokenControl.tools.some((t) => t.name === toolDef.name)) {
      tokenControl.tools.push(toolDef);
    }
  } else if (controls?.tokens?.tools) {
    controls.tokens.tools[toolDef.name] = toolDef;
  }
});

// Refrescar el Asistente del DG si está abierto y se actualiza un Personaje Jugador
Hooks.on("updateActor", (actor) => {
  if (actor.isPlayableCharacter && CatthulhuGMAssistant._instance?.rendered) {
    CatthulhuGMAssistant._instance.render();
  }
});

/**
 * Integración nativa con Dice So Nice!
 * Registra los Dados de Gato (dg y d6) con las caras oficiales del Nekonomicón
 * (1-2 Gatito Triste en rosa-ciruela, 3-6 Gatito Feliz en dorado ojo de gato) y sus bump maps.
 */
Hooks.once("diceSoNiceReady", async (dice3d) => {
  try {
    dice3d.addSystem(
      { id: CATTHULHU.SYSTEM_ID, name: "Cats of Catthulhu (Dados de Gato)" },
      "preferred"
    );

    await dice3d.addColorset(
      {
        name: "catthulhu-abyssal",
        description: "Cats of Catthulhu — Abisal y Oro",
        category: "Cats of Catthulhu",
        foreground: "#f2e963",
        background: "#143c42",
        outline: "#0a1b1e",
        edge: "#0a1b1e",
        texture: "none",
        material: "plastic",
      },
      "preferred"
    );

    const labels = CATTHULHU.DICE_3D.faces;
    const bumpMaps = CATTHULHU.DICE_3D.bumps;

    dice3d.addDicePreset(
      {
        type: "dg",
        labels,
        bumpMaps,
        system: CATTHULHU.SYSTEM_ID,
        colorset: "catthulhu-abyssal",
      },
      "d6"
    );

    dice3d.addDicePreset({
      type: "d6",
      labels,
      bumpMaps,
      system: CATTHULHU.SYSTEM_ID,
      colorset: "catthulhu-abyssal",
    });

    console.log("Cats of Catthulhu | Preset 3D de Dados de Gato registrado en Dice So Nice!");
  } catch (err) {
    console.warn("Cats of Catthulhu | No se pudo registrar el preset 3D en Dice So Nice!", err);
  }
});
