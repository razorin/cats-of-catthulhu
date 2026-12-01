import { CATTHULHU } from "../config.mjs";
import { CatthulhuRoller } from "./roller.mjs";

const { DialogV2 } = foundry.applications.api;
const { renderTemplate } = foundry.applications.handlebars;

/**
 * Diálogos interactivos ApplicationV2 para Desafíos, Gateríos y Encuentros con la Muerte.
 */
export class CatthulhuDialogs {
  /**
   * Diálogo de Desafío para un Personaje Gato (Fácil, Normal, Difícil, Extremo + GATET + Gloria + Destello).
   */
  static async openChallengeDialog(actor, { defaultDifficulty = "normal" } = {}) {
    const isCat = actor?.type === "gato";
    const arquetipo = isCat ? actor.arquetipo : null;
    const trasfondo = isCat ? actor.trasfondo : null;
    const experiencias = isCat ? actor.experiencias : [];
    const woundLevel = isCat ? actor.system.heridas.value : 0;

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/challenge-roll.hbs",
      {
        actor,
        isCat,
        defaultDifficulty,
        arquetipo,
        trasfondo,
        experiencias,
        vidasRestantes: isCat ? actor.system.vidas.value : 0,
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
            const gastarVidaAuto = esGloria && fd.get("gastarVidaAuto") === "on";
            const motivo = String(fd.get("motivo") || "").trim();

            return CatthulhuRoller.roll({
              actor,
              mode: "desafio",
              dificultad,
              esGatet,
              esGloria,
              gastarVidaAuto,
              motivo,
            });
          },
        },
        ...(isCat
          ? [
              {
                action: "blaze",
                label: game.i18n.localize("CATTHULHU.Dialog.BlazeOfGlory"),
                icon: "fas fa-fire",
                callback: async (_event, _button, dialog) => {
                  const form = dialog.element.querySelector("form");
                  const motivo = String(new FormData(form).get("motivo") || "").trim();
                  const confirmed = await DialogV2.confirm({
                    window: { title: game.i18n.localize("CATTHULHU.Blaze.ConfirmTitle") },
                    classes: ["catthulhu", "catthulhu-dialog"],
                    content: `<p>${game.i18n.format("CATTHULHU.Blaze.ConfirmBody", { name: actor.name })}</p>`,
                  });
                  if (!confirmed) return null;
                  return CatthulhuRoller.blazeOfGlory(actor, motivo);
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
            const motivo = String(fd.get("motivo") || "").trim();

            return CatthulhuRoller.roll({
              actor,
              mode: "gaterio",
              esGatet: isCat && exitoAuto,
              exitoAuto,
              esMuerteSubita,
              esPresa,
              motivo,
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
   * Diálogo de Encuentro con la Muerte (gasta 1 vida y tira 3dG).
   */
  static async openDeathsDoorDialog(actor) {
    if (!actor || actor.type !== "gato") return null;

    const content = `
      <form class="catthulhu-dialog-form">
        <div class="cat-dialog-banner banner-plum">
          <img src="${CATTHULHU.ICONS.lifeActive}" alt="" class="cat-dialog-icon" />
          <div>
            <strong>${game.i18n.localize("CATTHULHU.DeathsDoor.Title")}</strong>
            <p>${game.i18n.localize("CATTHULHU.DeathsDoor.Desc")}</p>
          </div>
        </div>
        <div class="cat-form-group">
          <label>${game.i18n.localize("CATTHULHU.Dialog.ReasonLabel")}</label>
          <input type="text" name="motivo" placeholder="${game.i18n.localize("CATTHULHU.DeathsDoor.Placeholder")}" />
        </div>
        <label class="cat-check-row">
          <input type="checkbox" name="gastarVidaAuto" checked />
          <span>${game.i18n.format("CATTHULHU.DeathsDoor.SpendLife", { vidas: actor.system.vidas.value })}</span>
        </label>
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
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const fd = new FormData(form);
            return CatthulhuRoller.roll({
              actor,
              mode: "muerte",
              gastarVidaAuto: fd.get("gastarVidaAuto") === "on",
              motivo: String(fd.get("motivo") || "").trim(),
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
