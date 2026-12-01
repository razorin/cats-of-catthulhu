import { CATTHULHU } from "../config.mjs";
import { getSetting } from "../settings.mjs";

const { renderTemplate } = foundry.applications.handlebars;

/**
 * Construcción y gestión interactiva de tarjetas de chat de Cats of Catthulhu.
 */
export class CatthulhuChat {
  static _buildCardContext({ actor, evaluation, motivo, rerolledIndices = [], rerollHistory = [] }) {
    const showNumbers = getSetting("showDiceNumbers", true);

    const diceDisplay = evaluation.dice.map((d) => {
      let img = d.isHappy ? CATTHULHU.ICONS.dieHappy : CATTHULHU.ICONS.dieSad;
      if (d.value === 1) img = CATTHULHU.ICONS.dieOne;
      else if (d.value === 6) img = CATTHULHU.ICONS.dieSix;
      if (d.autoUpgraded) img = CATTHULHU.ICONS.dieAuto;
      return {
        ...d,
        img,
        rerolled: rerolledIndices.includes(d.index),
        canReroll: evaluation.puedeChuche && !d.isSuccess && !d.autoUpgraded && !d.maldito,
      };
    });

    const outcomeKeyMap = {
      desafio: {
        exito: "CATTHULHU.Outcome.DesafioExito",
        parcial: "CATTHULHU.Outcome.DesafioParcial",
        fracaso: "CATTHULHU.Outcome.DesafioFracaso",
      },
      muerte: {
        exito: "CATTHULHU.Outcome.MuerteIleso",
        parcial: "CATTHULHU.Outcome.MuerteEscapa",
        muerte: "CATTHULHU.Outcome.MuerteFin",
      },
      gaterio: {
        exito: "CATTHULHU.Outcome.GaterioFuerte",
        parcial: "CATTHULHU.Outcome.GaterioUno",
        fracaso: "CATTHULHU.Outcome.GaterioCero",
      },
      percepcion: {
        exito: "CATTHULHU.Outcome.PercepcionClara",
        parcial: "CATTHULHU.Outcome.PercepcionParcial",
        fracaso: "CATTHULHU.Outcome.PercepcionNada",
      },
      suerteFallo: {
        exito: "CATTHULHU.Outcome.SuerteFalloBien",
        fracaso: "CATTHULHU.Outcome.SuerteFalloMal",
      },
      suerteMenor: {
        exito: "CATTHULHU.Outcome.SuerteMenorBien",
        fracaso: "CATTHULHU.Outcome.SuerteMenorMal",
      },
      suerteAciaga: {
        exito: "CATTHULHU.Outcome.SuerteAciagaBien",
        fracaso: "CATTHULHU.Outcome.SuerteAciagaMal",
      },
      bipedos: {
        exito: "CATTHULHU.Outcome.BipedosEntienden",
        fracaso: "CATTHULHU.Outcome.BipedosDensos",
      },
      libre: {
        exito: "CATTHULHU.Outcome.LibreMulti",
        parcial: "CATTHULHU.Outcome.LibreUno",
        fracaso: "CATTHULHU.Outcome.LibreCero",
      },
    };

    const modeTitleMap = {
      desafio: "CATTHULHU.RollMode.Desafio",
      muerte: "CATTHULHU.RollMode.Muerte",
      gaterio: "CATTHULHU.RollMode.Gaterio",
      percepcion: "CATTHULHU.RollMode.Percepcion",
      suerteFallo: "CATTHULHU.RollMode.SuerteFallo",
      suerteMenor: "CATTHULHU.RollMode.SuerteMenor",
      suerteAciaga: "CATTHULHU.RollMode.SuerteAciaga",
      bipedos: "CATTHULHU.RollMode.Bipedos",
      libre: "CATTHULHU.RollMode.Libre",
    };

    const specialMap = {
      gatillazo: {
        css: "special-gatillazo",
        title: "CATTHULHU.Special.GatillazoTitle",
        desc: "CATTHULHU.Special.GatillazoDesc",
      },
      exitoBochornoso: {
        css: "special-bochornoso",
        title: "CATTHULHU.Special.BochornosoTitle",
        desc: "CATTHULHU.Special.BochornosoDesc",
      },
      medianoche: {
        css: "special-medianoche",
        title: "CATTHULHU.Special.MedianocheTitle",
        desc: "CATTHULHU.Special.MedianocheDesc",
      },
      silencioUnos: {
        css: "special-silencio-unos",
        title: "CATTHULHU.Special.SilencioUnosTitle",
        desc: "CATTHULHU.Special.SilencioDesc",
      },
      silencioSeises: {
        css: "special-silencio-seises",
        title: "CATTHULHU.Special.SilencioSeisesTitle",
        desc: "CATTHULHU.Special.SilencioDesc",
      },
    };

    const woundBadges = Array.from({ length: evaluation.heridasSugeridas }, () => CATTHULHU.ICONS.wound);

    const scuffleEffects =
      evaluation.mode === "gaterio"
        ? Object.values(CATTHULHU.EFECTOS_GATERIO).map((e) => ({
            ...e,
            labelText: game.i18n.localize(e.label),
            shortText: game.i18n.localize(e.short),
          }))
        : [];

    const isPlayable = Boolean(actor?.isPlayableCharacter);
    const hasWoundNotice =
      isPlayable && actor.system.heridas.value > 0
        ? {
            level: actor.system.heridas.value,
            label: game.i18n.localize(actor.system.estadoHeridaLabel),
            desc: game.i18n.localize(actor.system.estadoHeridaDesc),
          }
        : null;

    return {
      actorName: actor?.name ?? game.i18n.localize("CATTHULHU.GM.Title"),
      actorImg: actor?.img ?? CATTHULHU.ICONS.gato,
      actorUuid: actor?.uuid ?? "",
      isCatActor: isPlayable,
      motivo,
      evaluation,
      diceDisplay,
      showNumbers,
      modeTitle: game.i18n.localize(modeTitleMap[evaluation.mode] ?? "CATTHULHU.RollMode.Desafio"),
      dificultadLabel:
        evaluation.mode === "desafio"
          ? game.i18n.localize(CATTHULHU.DIFICULTADES[evaluation.dificultad]?.label ?? "")
          : "",
      outcomeLabel: game.i18n.localize(
        outcomeKeyMap[evaluation.mode]?.[evaluation.outcome] ?? "CATTHULHU.Outcome.DesafioFracaso"
      ),
      special: evaluation.special ? specialMap[evaluation.special] : null,
      woundBadges,
      scuffleEffects,
      rerollHistory,
      hasChucheAction:
        evaluation.puedeChuche &&
        isPlayable &&
        diceDisplay.some((d) => d.canReroll),
      hasWoundNotice,
      icons: CATTHULHU.ICONS,
    };
  }

  static async postRollCard({ actor, roll, evaluation, motivo = "", secret = false, rerolledIndices = [] }) {
    const context = this._buildCardContext({ actor, evaluation, motivo, rerolledIndices });
    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/chat/roll-card.hbs",
      context
    );

    const msgData = {
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : ChatMessage.getSpeaker(),
      content,
      rolls: roll ? [roll] : [],
      flags: {
        [CATTHULHU.SYSTEM_ID]: {
          rollState: {
            actorUuid: actor?.uuid ?? null,
            motivo,
            values: evaluation.values,
            rerolledIndices,
            rerollHistory: [],
            evaluation,
            options: {
              mode: evaluation.mode,
              dificultad: evaluation.dificultad,
              esGatet: evaluation.esGatet,
              esGloria: evaluation.esGloria,
              esMuerteSubita: evaluation.esMuerteSubita,
              esNoGato: evaluation.esNoGato,
              exitoAuto: evaluation.autoSuccessApplied,
              malditoIndices: evaluation.malditoIndices ?? [],
            },
          },
        },
      },
    };

    if (secret) {
      msgData.whisper = ChatMessage.getWhisperRecipients("GM").map((u) => u.id);
      msgData.blind = false;
    } else if (typeof ChatMessage.applyRollMode === "function") {
      const rollMode = game.settings?.get("core", "rollMode");
      if (rollMode) ChatMessage.applyRollMode(msgData, rollMode);
    }

    return ChatMessage.create(msgData);
  }

  static async updateRollCard(message, { actor, evaluation, motivo, rerolledIndices, rerollHistory, options }) {
    const context = this._buildCardContext({
      actor,
      evaluation,
      motivo,
      rerolledIndices,
      rerollHistory,
    });
    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/chat/roll-card.hbs",
      context
    );

    await message.update({
      content,
      [`flags.${CATTHULHU.SYSTEM_ID}.rollState`]: {
        actorUuid: actor?.uuid ?? null,
        motivo,
        values: evaluation.values,
        rerolledIndices,
        rerollHistory,
        evaluation,
        options,
      },
    });
  }

  static async postBlazeOfGloryCard({ actor, motivo = "" }) {
    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/chat/event-card.hbs",
      {
        cssClass: "event-blaze",
        icon: CATTHULHU.ICONS.dieAuto,
        title: game.i18n.localize("CATTHULHU.Blaze.Title"),
        subtitle: actor.name,
        body: game.i18n.format("CATTHULHU.Blaze.Body", {
          name: actor.name,
          motivo: motivo || game.i18n.localize("CATTHULHU.Blaze.DefaultMotivo"),
        }),
        footer: game.i18n.localize("CATTHULHU.Blaze.Footer"),
      }
    );
    return ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content,
    });
  }

  static async postEventCard({ actor = null, cssClass = "event-info", icon = CATTHULHU.ICONS.paw, title, subtitle = "", body, footer = "" }) {
    const content = await renderTemplate(
      "systems/cats-of-catthulhu/templates/chat/event-card.hbs",
      { cssClass, icon, title, subtitle, body, footer }
    );
    return ChatMessage.create({
      speaker: actor ? ChatMessage.getSpeaker({ actor }) : ChatMessage.getSpeaker(),
      content,
    });
  }

  /**
   * Conecta listeners delegados a los mensajes de chat renderizados (Foundry v14 `renderChatMessageHTML`).
   */
  static bindChatListeners(message, html) {
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root) return;

    // 1. Repetir dado gastando 1 Chuche
    root.querySelectorAll("[data-action='reroll-chuche']").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const dieIndex = Number(btn.dataset.dieIndex);
        if (Number.isNaN(dieIndex)) return;
        const { CatthulhuRoller } = await import("./roller.mjs");
        await CatthulhuRoller.rerollDieWithChuche(message, dieIndex);
      });
    });

    // 2. Aplicar heridas sugeridas (narrativo: 1 clic opcional)
    root.querySelectorAll("[data-action='apply-wounds']").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const count = Number(btn.dataset.wounds || 1);
        const flag = message.getFlag(CATTHULHU.SYSTEM_ID, "rollState");
        const actor = flag?.actorUuid ? await fromUuid(flag.actorUuid) : null;
        if (!actor) return;
        if (!actor.isOwner && !game.user.isGM) {
          ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.NotOwner"));
          return;
        }
        await actor.sufrirHerida(count);
        ui.notifications?.info(
          game.i18n.format("CATTHULHU.Info.WoundsApplied", { name: actor.name, count })
        );
      });
    });

    // 3. Elegir efecto de Gaterío y publicarlo al chat
    root.querySelectorAll("[data-action='declare-scuffle-effect']").forEach((btn) => {
      btn.addEventListener("click", async (ev) => {
        ev.preventDefault();
        const effectId = btn.dataset.effect;
        const effect = CATTHULHU.EFECTOS_GATERIO[effectId];
        if (!effect) return;
        const flag = message.getFlag(CATTHULHU.SYSTEM_ID, "rollState");
        const actor = flag?.actorUuid ? await fromUuid(flag.actorUuid) : null;
        await CatthulhuChat.postEventCard({
          actor,
          cssClass: "event-scuffle-effect",
          icon: CATTHULHU.ICONS.paw,
          title: `${game.i18n.localize("CATTHULHU.ScuffleEffect.Declared")}: ${game.i18n.localize(effect.label)}`,
          subtitle: actor?.name ?? "",
          body: game.i18n.localize(effect.short),
        });
      });
    });
  }
}
