import { CATTHULHU } from "../config.mjs";
import { CatthulhuRoller } from "./roller.mjs";

const { DialogV2 } = foundry.applications.api;
const { renderTemplate } = foundry.applications.handlebars;

/**
 * Diálogos interactivos ApplicationV2 para Desafíos, Gateríos y Encuentros con la Muerte.
 */
export class CatthulhuDialogs {
  /**
   * Comprueba si un Personaje Gato está fallecido / sin vidas y avisa antes de abrir cualquier diálogo.
   */
  static _checkCatAlive(actor) {
    if (actor?.type === "gato" && actor.system.sinVidas) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CatDeceased"));
      return false;
    }
    return true;
  }

  /**
   * Diálogo de Desafío para un Personaje Gato (Fácil, Normal, Difícil, Extremo + GATET + Gloria + Destello).
   */
  static async openChallengeDialog(actor, { defaultDifficulty = "normal" } = {}) {
    if (!this._checkCatAlive(actor)) return null;

    const isCat = actor?.type === "gato";
    const arquetipo = isCat ? actor.arquetipo : null;
    const trasfondo = isCat ? actor.trasfondo : null;
    const experiencias = isCat ? actor.experiencias : [];
    const woundLevel = isCat ? actor.system.heridas.value : 0;
    const vidasRestantes = isCat ? actor.system.vidas.value : 0;

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/challenge-roll.hbs",
      {
        actor,
        isCat,
        defaultDifficulty,
        arquetipo,
        trasfondo,
        experiencias,
        vidasRestantes,
        puedeGastarVida: vidasRestantes > 1,
        chuchesRestantes: isCat ? actor.system.chuches.value : 0,
        woundNotice:
          woundLevel > 0
            ? {
                level: woundLevel,
                label: game.i18n.localize(actor.system.estadoHeridaLabel),
                desc: game.i18n.localize(actor.system.estadoHeridaDesc),
              }
            : null,
        dificultades: Object.values(CATTHULHU.DIFICULTADES).map((d) => ({
          ...d,
          labelText: game.i18n.localize(d.label),
          hintText: game.i18n.localize(d.hint),
          checked: d.id === defaultDifficulty,
        })),
        icons: CATTHULHU.ICONS,
      }
    );

    return DialogV2.wait({
      window: {
        title: actor
          ? game.i18n.format("CATTHULHU.Dialog.ChallengeTitleActor", { name: actor.name })
          : game.i18n.localize("CATTHULHU.Dialog.ChallengeTitle"),
        icon: "fas fa-paw",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content,
      render: (_event, dialog) => {
        const el = dialog.element;
        const diffRadios = el.querySelectorAll("input[name='dificultad']");
        const gloriaRow = el.querySelector("[data-gloria-row]");
        const extremeNotice = el.querySelector("[data-extreme-notice]");
        const syncVisibility = () => {
          const selected = el.querySelector("input[name='dificultad']:checked")?.value;
          const isExtreme = selected === "extremo";
          if (gloriaRow) gloriaRow.style.display = isExtreme && isCat ? "flex" : "none";
          if (extremeNotice) extremeNotice.style.display = isExtreme ? "block" : "none";
        };
        diffRadios.forEach((r) => r.addEventListener("change", syncVisibility));
        syncVisibility();
      },
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("CATTHULHU.Dialog.RollCatDice"),
          icon: "fas fa-dice",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const fd = new FormData(form);
            const dificultad = String(fd.get("dificultad") || "normal");
            const esGatet = fd.get("esGatet") === "on";
            const esGloria = dificultad === "extremo" && fd.get("esGloria") === "on";

            return CatthulhuRoller.roll({
              actor,
              mode: "desafio",
              dificultad,
              esGatet,
              esGloria,
              gastarVidaAuto: esGloria,
            });
          },
        },
        ...(isCat
          ? [
              {
                action: "blaze",
                label: game.i18n.localize("CATTHULHU.Dialog.BlazeOfGlory"),
                icon: "fas fa-fire",
                callback: async () => {
                  const confirmed = await DialogV2.confirm({
                    window: { title: game.i18n.localize("CATTHULHU.Blaze.ConfirmTitle") },
                    classes: ["catthulhu", "catthulhu-dialog"],
                    content: `<p>${game.i18n.format("CATTHULHU.Blaze.ConfirmBody", { name: actor.name })}</p>`,
                  });
                  if (!confirmed) return null;
                  return CatthulhuRoller.blazeOfGlory(actor);
                },
              },
            ]
          : []),
        {
          action: "cancel",
          label: game.i18n.localize("CATTHULHU.Dialog.Cancel"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /**
   * Diálogo de Gaterío (Pelea) válido para Gatos y Criaturas/No-Gatos.
   */
  static async openScuffleDialog(actor) {
    if (!this._checkCatAlive(actor)) return null;

    const isCat = actor?.type === "gato";
    const isCreature = actor?.type === "criatura";
    const defaultGatet = isCat
      ? Boolean(actor.arquetipo?.system?.exitoGaterio)
      : Boolean(actor?.system?.belicoso);
    const defaultPresa = isCreature ? Boolean(actor.system.esPresa) : false;

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/scuffle-roll.hbs",
      {
        actor,
        isCat,
        isCreature,
        usaLogicaInvertida: isCreature && actor.system.usaLogicaInvertida,
        defaultGatet,
        defaultPresa,
        icons: CATTHULHU.ICONS,
      }
    );

    return DialogV2.wait({
      window: {
        title: actor
          ? game.i18n.format("CATTHULHU.Dialog.ScuffleTitleActor", { name: actor.name })
          : game.i18n.localize("CATTHULHU.Dialog.ScuffleTitle"),
        icon: "fas fa-fist-raised",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content,
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("CATTHULHU.Dialog.RollScuffle"),
          icon: "fas fa-dice",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const fd = new FormData(form);
            const exitoAuto = fd.get("exitoAuto") === "on";
            const esMuerteSubita = isCat && fd.get("esMuerteSubita") === "on";
            const esPresa = isCreature && fd.get("esPresa") === "on";

            return CatthulhuRoller.roll({
              actor,
              mode: "gaterio",
              esGatet: isCat && exitoAuto,
              exitoAuto,
              esMuerteSubita,
              esPresa,
            });
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("CATTHULHU.Dialog.Cancel"),
          icon: "fas fa-times",
        },
      ],
    });
  }

  /**
   * Diálogo de Encuentro con la Muerte (gasta automáticamente 1 vida y tira 3dG).
   */
  static async openDeathsDoorDialog(actor) {
    if (!actor || actor.type !== "gato") return null;
    if (!this._checkCatAlive(actor)) return null;

    if (actor.system.vidas.value <= 1) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.LastLifeCannotSpend"));
      return null;
    }

    const nextOrdinal = Math.min(7, actor.system.vidaOrdinal + 1);
    const content = `
      <form class="catthulhu-dialog-form">
        <div class="cat-dialog-banner banner-plum">
          <img src="${CATTHULHU.ICONS.lifeActive}" alt="" class="cat-dialog-icon" />
          <div>
            <strong>${game.i18n.localize("CATTHULHU.DeathsDoor.Title")}</strong>
            <p>${game.i18n.localize("CATTHULHU.DeathsDoor.Desc")}</p>
          </div>
        </div>
        <p class="cat-dialog-help is-warning">
          <i class="fas fa-eye"></i> ${game.i18n.format("CATTHULHU.DeathsDoor.AutoSpendNotice", {
            nextOrdinal,
            vidas: actor.system.vidas.value - 1,
          })}
        </p>
      </form>
    `;

    return DialogV2.wait({
      window: {
        title: `${game.i18n.localize("CATTHULHU.DeathsDoor.Title")} — ${actor.name}`,
        icon: "fas fa-skull",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content,
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("CATTHULHU.DeathsDoor.RollButton"),
          icon: "fas fa-dice",
          default: true,
          callback: async () => {
            return CatthulhuRoller.roll({
              actor,
              mode: "muerte",
              gastarVidaAuto: true,
            });
          },
        },
        {
          action: "cancel",
          label: game.i18n.localize("CATTHULHU.Dialog.Cancel"),
          icon: "fas fa-times",
        },
      ],
    });
  }
}
