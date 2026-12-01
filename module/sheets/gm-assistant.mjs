import { CATTHULHU } from "../config.mjs";
import { CatthulhuRoller } from "../dice/roller.mjs";
import { CatthulhuDialogs } from "../dice/dialogs.mjs";
import { CatthulhuChat } from "../dice/chat.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Asistente flotante del Director de Gatos (ApplicationV2, solo para el DG).
 * Centraliza Tiradas de Suerte, Simples Bípedos, Ponerle el cascabel al gato,
 * gestión de Colonia/Manada/Corte, Generador de Fortalezas (Edda de Hierro) y
 * referencias rápidas del Libro II y Libro III (Tabla de Gateríos por tamaño y 5 Reglas de Zarpa).
 */
export class CatthulhuGMAssistant extends HandlebarsApplicationMixin(ApplicationV2) {
  static _instance = null;

  static DEFAULT_OPTIONS = {
    id: "catthulhu-gm-assistant",
    classes: ["catthulhu", "catthulhu-gm-assistant"],
    position: {
      width: 580,
      height: 680,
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
      rollFree: this._onRollFree,
      ringTheBell: this._onRingTheBell,
      rollFortress: this._onRollFortress,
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
      .filter((a) => a.isPlayableCharacter)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => ({
        id: a.id,
        name: a.name,
        img: a.img,
        type: a.type,
        typeLabel: game.i18n.localize(`TYPES.Actor.${a.type}`),
        arquetipo: a.arquetipo?.name ?? "—",
        actuaPrimero: Boolean(a.arquetipo?.system?.actuaPrimero),
        chuches: a.system.chuches.value,
        chuchesMax: a.system.chuches.max,
        heridas: a.system.heridas.value,
        estadoHerida: game.i18n.localize(a.system.estadoHeridaLabel),
        hasLives: a.hasSevenLives,
        vidas: a.hasSevenLives ? a.system.vidas.value : null,
        isFuria: a.type === "furia",
        furiaStatus: a.type === "furia" ? `${a.system.estatus} · ${game.i18n.localize(a.system.estatusLabel)}` : "",
        muerto: a.system.sinVidas,
      }));

    return {
      ...context,
      cats,
      scuffleMatrix: CATTHULHU.TABLA_GATERIOS_TAMANO.map((row) => ({
        size: game.i18n.localize(row.sizeKey),
        catVsTarget: game.i18n.localize(row.catVsTarget),
        targetVsCat: game.i18n.localize(row.targetVsCat),
      })),
      reglasDeZarpa: CATTHULHU.REGLAS_DE_ZARPA.map((r) => ({
        title: game.i18n.localize(r.title),
        desc: game.i18n.localize(r.desc),
      })),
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

  static async _onRollFree() {
    await CatthulhuDialogs.openFreeRollDialog();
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

  /** Lanza el Generador de Fortalezas de La Edda de Hierro (Libro III, págs. 67-68). */
  static async _onRollFortress() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.tablas-mundos`);
    if (!pack) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.GM.FortressPackMissing"));
      return;
    }
    const tables = await pack.getDocuments();
    const table = tables.find((t) => t.id === "catTblEddaFort01");
    if (!table) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.GM.FortressPackMissing"));
      return;
    }

    const pool = [...table.results.contents];
    const picked = [];
    const seenCats = new Set();
    while (picked.length < 4 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      const [item] = pool.splice(idx, 1);
      const text = item.text || item.description || "";
      const catMatch = text.match(/<strong>(.*?)<\/strong>/);
      const cat = catMatch ? catMatch[1] : String(picked.length);
      if (seenCats.has(cat) && pool.length >= 4 - picked.length) continue;
      seenCats.add(cat);
      picked.push(text);
    }

    const listHtml = picked.map((t) => `<li>${t}</li>`).join("");
    await CatthulhuChat.postEventCard({
      cssClass: "event-fortress",
      icon: CATTHULHU.ICONS.fortress,
      title: game.i18n.localize("CATTHULHU.GM.FortressCardTitle"),
      subtitle: game.i18n.localize("CATTHULHU.GM.FortressCardSubtitle"),
      body: `<ol class="cat-fortress-list">${listHtml}</ol>`,
      footer: game.i18n.localize("CATTHULHU.GM.FortressCardFooter"),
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
        icon: actor.type === "perro" ? CATTHULHU.ICONS.bone : CATTHULHU.ICONS.chuche,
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
    const pcs = game.actors.filter((a) => a.isPlayableCharacter && !a.system.sinVidas);
    for (const pc of pcs) {
      await pc.reiniciarSesion({ curarHeridas: false });
    }
    ui.notifications?.info(
      game.i18n.format("CATTHULHU.GM.ResetDone", { count: pcs.length })
    );
    this.render();
  }

  static async _onResetSessionHeal() {
    const pcs = game.actors.filter((a) => a.isPlayableCharacter && !a.system.sinVidas);
    for (const pc of pcs) {
      await pc.reiniciarSesion({ curarHeridas: true });
    }
    ui.notifications?.info(
      game.i18n.format("CATTHULHU.GM.ResetHealDone", { count: pcs.length })
    );
    this.render();
  }
}
