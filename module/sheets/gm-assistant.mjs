import { CATTHULHU } from "../config.mjs";
import { CatthulhuRoller } from "../dice/roller.mjs";
import { CatthulhuChat } from "../dice/chat.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Asistente flotante del Director de Gatos (ApplicationV2, solo para el DG).
 * Centraliza Tiradas de Suerte, Simples Bípedos, Ponerle el cascabel al gato y gestión de Chuches/sesión.
 */
export class CatthulhuGMAssistant extends HandlebarsApplicationMixin(ApplicationV2) {
  static _instance = null;

  static DEFAULT_OPTIONS = {
    id: "catthulhu-gm-assistant",
    classes: ["catthulhu", "catthulhu-gm-assistant"],
    position: {
      width: 520,
      height: "auto",
    },
    window: {
      title: "CATTHULHU.GM.Title",
      icon: "fas fa-cat",
      resizable: true,
    },
    actions: {
      rollFalloTecnico: this._onRollFalloTecnico,
      rollSuerteMenor: this._onRollSuerteMenor,
      rollSuerteAciaga: this._onRollSuerteAciaga,
      rollBipedos: this._onRollBipedos,
      rollPercepcion: this._onRollPercepcion,
      ringTheBell: this._onRingTheBell,
      giveChuche: this._onGiveChuche,
      openCat: this._onOpenCat,
      resetSession: this._onResetSession,
      resetSessionHeal: this._onResetSessionHeal,
    },
  };

  static PARTS = {
    body: {
      template: "systems/cats-of-catthulhu/templates/dialogs/gm-assistant.hbs",
      scrollable: [""],
    },
  };

  static open() {
    if (!game.user.isGM) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.GMOnly"));
      return null;
    }
    if (!this._instance) {
      this._instance = new this();
    }
    this._instance.render({ force: true });
    return this._instance;
  }

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const cats = game.actors
      .filter((a) => a.type === "gato")
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => ({
        id: a.id,
        name: a.name,
        img: a.img,
        arquetipo: a.arquetipo?.name ?? "—",
        actuaPrimero: Boolean(a.arquetipo?.system?.actuaPrimero),
        chuches: a.system.chuches.value,
        chuchesMax: a.system.chuches.max,
        heridas: a.system.heridas.value,
        estadoHerida: game.i18n.localize(a.system.estadoHeridaLabel),
        vidas: a.system.vidas.value,
        muerto: a.system.sinVidas,
      }));

    return {
      ...context,
      cats,
      icons: CATTHULHU.ICONS,
    };
  }

  static async _onRollFalloTecnico() {
    await CatthulhuRoller.roll({
      mode: "suerteFallo",
      secret: true,
      motivo: game.i18n.localize("CATTHULHU.GM.FalloTecnicoHint"),
    });
  }

  static async _onRollSuerteMenor() {
    await CatthulhuRoller.roll({
      mode: "suerteMenor",
      motivo: game.i18n.localize("CATTHULHU.GM.SuerteMenorHint"),
    });
  }

  static async _onRollSuerteAciaga() {
    await CatthulhuRoller.roll({
      mode: "suerteAciaga",
      motivo: game.i18n.localize("CATTHULHU.GM.SuerteAciagaHint"),
    });
  }

  static async _onRollBipedos() {
    await CatthulhuRoller.roll({
      mode: "bipedos",
      motivo: game.i18n.localize("CATTHULHU.GM.BipedosHint"),
    });
  }

  static async _onRollPercepcion() {
    await CatthulhuRoller.roll({
      mode: "percepcion",
      motivo: game.i18n.localize("CATTHULHU.GM.PercepcionHint"),
    });
  }

  static async _onRingTheBell() {
    await CatthulhuChat.postEventCard({
      cssClass: "event-bell",
      icon: CATTHULHU.ICONS.bell,
      title: game.i18n.localize("CATTHULHU.GM.BellCardTitle"),
      subtitle: game.i18n.localize("CATTHULHU.GM.BellCardSubtitle"),
      body: game.i18n.localize("CATTHULHU.GM.BellCardBody"),
      footer: game.i18n.localize("CATTHULHU.GM.BellCardFooter"),
    });
  }

  static async _onGiveChuche(_event, target) {
    const actor = game.actors.get(target.dataset.actorId);
    if (!actor) return;
    const ok = await actor.ganarChuche(1);
    if (ok) {
      await CatthulhuChat.postEventCard({
        actor,
        cssClass: "event-chuche-award",
        icon: CATTHULHU.ICONS.chuche,
        title: game.i18n.localize("CATTHULHU.GM.AwardChucheTitle"),
        subtitle: actor.name,
        body: game.i18n.format("CATTHULHU.GM.AwardChucheBody", { name: actor.name }),
      });
      this.render();
    }
  }

  static async _onOpenCat(_event, target) {
    const actor = game.actors.get(target.dataset.actorId);
    actor?.sheet?.render({ force: true });
  }

  static async _onResetSession() {
    const cats = game.actors.filter((a) => a.type === "gato" && !a.system.sinVidas);
    for (const cat of cats) {
      await cat.reiniciarSesion({ curarHeridas: false });
    }
    ui.notifications?.info(
      game.i18n.format("CATTHULHU.GM.ResetDone", { count: cats.length })
    );
    this.render();
  }

  static async _onResetSessionHeal() {
    const cats = game.actors.filter((a) => a.type === "gato" && !a.system.sinVidas);
    for (const cat of cats) {
      await cat.reiniciarSesion({ curarHeridas: true });
    }
    ui.notifications?.info(
      game.i18n.format("CATTHULHU.GM.ResetHealDone", { count: cats.length })
    );
    this.render();
  }
}
