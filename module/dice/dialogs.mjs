import { CATTHULHU } from "../config.mjs";
import { CatthulhuRoller } from "./roller.mjs";

const { DialogV2 } = foundry.applications.api;
const { renderTemplate } = foundry.applications.handlebars;

/**
 * Diálogos interactivos ApplicationV2 para Desafíos, Gateríos y Encuentros con la Muerte.
 */
export class CatthulhuDialogs {
  /**
   * Comprueba si un personaje jugador está fallecido / sin vidas y avisa antes de abrir cualquier diálogo.
   */
  static _checkAlive(actor) {
    if (actor?.isPlayableCharacter && actor.system.sinVidas) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CatDeceased"));
      return false;
    }
    return true;
  }

  /**
   * Diálogo de Desafío para Gatos, Perros y Gatos de Furia.
   */
  static async openChallengeDialog(actor, { defaultDifficulty = "normal" } = {}) {
    if (!this._checkAlive(actor)) return null;

    const isPlayable = Boolean(actor?.isPlayableCharacter);
    const hasLives = Boolean(actor?.hasSevenLives);
    const isFuria = actor?.type === "furia";
    const arquetipo = isPlayable ? actor.arquetipo : null;
    const trasfondo = isPlayable ? actor.trasfondo : null;
    const experiencias = isPlayable ? actor.experiencias : [];
    const woundLevel = isPlayable ? actor.system.heridas.value : 0;
    const vidasRestantes = hasLives ? actor.system.vidas.value : 0;

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/challenge-roll.hbs",
      {
        actor,
        isPlayable,
        hasLives,
        isFuria,
        furiaStatusText: isFuria
          ? `${actor.system.estatus} · ${game.i18n.localize(actor.system.estatusLabel)} (${game.i18n.localize(actor.system.corteLabel)})`
          : "",
        defaultDifficulty,
        arquetipo,
        trasfondo,
        experiencias,
        vidasRestantes,
        puedeGastarVida: hasLives && vidasRestantes > 1,
        chuchesRestantes: isPlayable ? actor.system.chuches.value : 0,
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
          if (gloriaRow) gloriaRow.style.display = isExtreme && hasLives ? "flex" : "none";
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
            const esGloria = hasLives && dificultad === "extremo" && fd.get("esGloria") === "on";
            const esMaldito = fd.get("esMaldito") === "on";

            return CatthulhuRoller.roll({
              actor,
              mode: "desafio",
              dificultad,
              esGatet,
              esGloria,
              esMaldito,
              gastarVidaAuto: esGloria,
            });
          },
        },
        ...(hasLives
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
   * Diálogo de Gaterío (Pelea) válido para Gatos, Perros, Gatos de Furia y Criaturas/No-Gatos.
   */
  static async openScuffleDialog(actor) {
    if (!this._checkAlive(actor)) return null;

    const isPlayable = Boolean(actor?.isPlayableCharacter);
    const isCreature = actor?.type === "criatura";
    const defaultGatet = isPlayable
      ? Boolean(actor.arquetipo?.system?.exitoGaterio)
      : Boolean(actor?.system?.belicoso);
    const defaultPresa = isCreature ? Boolean(actor.system.esPresa) : false;

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/scuffle-roll.hbs",
      {
        actor,
        isCat: isPlayable,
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
            const esMuerteSubita = isPlayable && fd.get("esMuerteSubita") === "on";
            const esPresa = isCreature && fd.get("esPresa") === "on";

            return CatthulhuRoller.roll({
              actor,
              mode: "gaterio",
              esGatet: isPlayable && exitoAuto,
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
   * Diálogo de Encuentro con la Muerte (gasta automáticamente 1 vida y tira 3dG; solo Gatos y Gatos de Furia).
   */
  static async openDeathsDoorDialog(actor) {
    if (!actor || !actor.hasSevenLives) return null;
    if (!this._checkAlive(actor)) return null;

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

  /**
   * Diálogo de Tirada Libre (XdG + Dificultad opcional + Éxito auto + Lógica No-Gato).
   * Respeta el modo de tirada activo en el chat de Foundry (Público / Privado DG / A ciegas / Propio).
   */
  static async openFreeRollDialog(actor = null, { defaultCount = 2 } = {}) {
    const resolvedActor =
      actor ?? canvas?.tokens?.controlled?.[0]?.actor ?? game.user?.character ?? null;

    if (resolvedActor && !this._checkAlive(resolvedActor)) return null;

    const defaultNoGato =
      resolvedActor?.type === "criatura" && Boolean(resolvedActor.system.usaLogicaInvertida);

    const diceChoices = [1, 2, 3, 4, 5, 6].map((n) => ({
      count: n,
      checked: n === defaultCount,
    }));

    const modeChoices = [
      {
        id: "libre",
        labelText: game.i18n.localize("CATTHULHU.FreeRoll.ModeFree"),
        hintText: game.i18n.localize("CATTHULHU.FreeRoll.ModeFreeHint"),
        checked: true,
        extreme: false,
      },
      ...Object.values(CATTHULHU.DIFICULTADES).map((d) => ({
        id: d.id,
        labelText: game.i18n.localize(d.label),
        hintText: game.i18n.localize(d.hint),
        checked: false,
        extreme: Boolean(d.extreme),
      })),
    ];

    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/dialogs/free-roll.hbs",
      {
        actor: resolvedActor,
        diceChoices,
        modeChoices,
        defaultNoGato,
        icons: CATTHULHU.ICONS,
      }
    );

    return DialogV2.wait({
      window: {
        title: resolvedActor
          ? game.i18n.format("CATTHULHU.FreeRoll.TitleActor", { name: resolvedActor.name })
          : game.i18n.localize("CATTHULHU.FreeRoll.Title"),
        icon: "fas fa-dice",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content,
      buttons: [
        {
          action: "roll",
          label: game.i18n.localize("CATTHULHU.Dialog.RollCatDice"),
          icon: "fas fa-dice",
          default: true,
          callback: async (_event, _button, dialog) => {
            const form = dialog.element.querySelector("form");
            const fd = new FormData(form);
            const diceCount = Number(fd.get("diceCount") || 2);
            const diffChoice = String(fd.get("dificultad") || "libre");
            const exitoAuto = fd.get("exitoAuto") === "on";
            const esNoGato = fd.get("esNoGato") === "on";

            const isLibre = diffChoice === "libre";
            return CatthulhuRoller.roll({
              actor: resolvedActor,
              mode: isLibre ? "libre" : "desafio",
              dificultad: isLibre ? "normal" : diffChoice,
              diceCount,
              esGatet: exitoAuto,
              exitoAuto,
              esNoGato,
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
