import { CATTHULHU } from "../config.mjs";
import { getSetting } from "../settings.mjs";
import { buildSlots } from "../helpers/handlebars.mjs";
import { CatthulhuDialogs } from "../dice/dialogs.mjs";
import { CatthulhuRoller } from "../dice/roller.mjs";
import { CatthulhuChat } from "../dice/chat.mjs";
import { CatthulhuItem } from "../documents/item.mjs";

const { api, sheets } = foundry.applications;
const { TextEditor } = foundry.applications.ux;

/**
 * Hoja de Personaje Gato (ApplicationV2 nativa de Foundry v14).
 */
export class CatthulhuGatoSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["catthulhu", "sheet", "actor", "gato"],
    position: {
      width: 840,
      height: 780,
    },
    window: {
      resizable: true,
    },
    form: {
      submitOnChange: true,
      closeOnSubmit: false,
    },
    actions: {
      onEditImage: this._onEditImage,
      setChuche: this._onSetChuche,
      setHerida: this._onSetHerida,
      setVida: this._onSetVida,
      pettingCure: this._onPettingCure,
      healWithLife: this._onHealWithLife,
      healWithChuche: this._onHealWithChuche,
      rollChallenge: this._onRollChallenge,
      rollScuffle: this._onRollScuffle,
      rollPerception: this._onRollPerception,
      rollDeathsDoor: this._onRollDeathsDoor,
      toggleTrasfondoUsado: this._onToggleTrasfondoUsado,
      postItemToChat: this._onPostItemToChat,
      openItem: this._onOpenItem,
      deleteItem: this._onDeleteItem,
      createItem: this._onCreateItem,
      clearScents: this._onClearScents,
      reviveCat: this._onReviveCat,
    },
  };

  static PARTS = {
    header: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-header.hbs",
    },
    tabs: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-tabs.hbs",
    },
    ficha: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-ficha.hbs",
      scrollable: [""],
    },
    aventuras: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-aventuras.hbs",
      scrollable: [""],
    },
    chuleta: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-chuleta.hbs",
      scrollable: [""],
    },
  };

  static TABS = {
    primary: {
      initial: "ficha",
      tabs: [
        { id: "ficha", label: "CATTHULHU.Sheet.Tabs.Ficha", icon: "fas fa-cat" },
        { id: "aventuras", label: "CATTHULHU.Sheet.Tabs.Aventuras", icon: "fas fa-paw" },
        { id: "chuleta", label: "CATTHULHU.Sheet.Tabs.Chuleta", icon: "fas fa-book-open" },
      ],
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const system = actor.system;

    const arquetipo = actor.arquetipo;
    const trasfondo = actor.trasfondo;
    const experiencias = actor.experiencias;

    const chucheSlots = buildSlots(system.chuches.value, system.chuches.max);
    const heridaSlots = buildSlots(system.heridas.value, system.heridas.max);
    const vidaSlots = buildSlots(system.vidas.value, system.vidas.max);

    const estiloVidaInfo = CATTHULHU.ESTILOS_VIDA[system.estiloVida];
    const tipoRazaInfo = CATTHULHU.TIPOS_RAZA[system.tipoRaza];
    const longitudPeloInfo = CATTHULHU.LONGITUD_PELO[system.descripcion.longitudPelo];

    const historiaHTML = await TextEditor.implementation.enrichHTML(system.historia ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });
    const notasHTML = await TextEditor.implementation.enrichHTML(system.notas ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });

    const trasfondoDescHTML = trasfondo
      ? await TextEditor.implementation.enrichHTML(trasfondo.system.descripcion ?? "", {
          secrets: actor.isOwner,
          relativeTo: trasfondo,
        })
      : "";

    const arquetipoDescHTML = arquetipo
      ? await TextEditor.implementation.enrichHTML(arquetipo.system.descripcion ?? "", {
          secrets: actor.isOwner,
          relativeTo: arquetipo,
        })
      : "";

    const vidaEstadoLabel = system.sinVidas
      ? game.i18n.localize("CATTHULHU.Lives.Deceased")
      : system.enUltimaVida
        ? game.i18n.localize("CATTHULHU.Lives.LastLife")
        : game.i18n.format("CATTHULHU.Lives.Ordinal", { ordinal: system.vidaOrdinal });

    return {
      ...context,
      actor,
      system,
      editable: this.isEditable,
      arquetipo,
      arquetipoDescHTML,
      arquetipoFacilidad: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conFacilidad) : [],
      arquetipoSuerte: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conSuerte) : [],
      trasfondo,
      trasfondoDescHTML,
      experiencias,
      chucheSlots,
      heridaSlots,
      vidaSlots,
      vidaEstadoLabel,
      woundStateLabel: game.i18n.localize(system.estadoHeridaLabel),
      woundStateDesc: game.i18n.localize(system.estadoHeridaDesc),
      canPettingCure: getSetting("rulePettingCure", true) && system.chuches.value === 0,
      showScentMarking: getSetting("ruleScentMarking", true),
      showOneThing: getSetting("ruleOneThing", true),
      estilosVidaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.ESTILOS_VIDA).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      tiposRazaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.TIPOS_RAZA).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      longitudPeloOptions: Object.fromEntries(
        Object.entries(CATTHULHU.LONGITUD_PELO).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      cazaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.CAZA).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      estiloVidaHint: estiloVidaInfo ? game.i18n.localize(estiloVidaInfo.hint) : "",
      tipoRazaHint: tipoRazaInfo ? game.i18n.localize(tipoRazaInfo.hint) : "",
      longitudPeloHint: longitudPeloInfo ? game.i18n.localize(longitudPeloInfo.hint) : "",
      historiaHTML,
      notasHTML,
      efectosGaterio: Object.values(CATTHULHU.EFECTOS_GATERIO).map((e) => ({
        ...e,
        labelText: game.i18n.localize(e.label),
        shortText: game.i18n.localize(e.short),
      })),
      reglasDePata: CATTHULHU.REGLAS_DE_PATA.map((r) => ({
        title: game.i18n.localize(r.title),
        desc: game.i18n.localize(r.desc),
      })),
      icons: CATTHULHU.ICONS,
      tabs: this._prepareTabs("primary"),
    };
  }

  /** @override */
  async _preparePartContext(partId, context, options) {
    context = await super._preparePartContext(partId, context, options);
    if (["ficha", "aventuras", "chuleta"].includes(partId)) {
      context.tab = context.tabs[partId];
    }
    return context;
  }

  /**
   * Al soltar un Arquetipo o Trasfondo en la ficha del Gato, sustituye limpiamente el anterior
   * para mantener un único Arquetipo activo y una única Historia Gatuna activa.
   * @override
   */
  async _onDropItem(event, dataOrItem) {
    if (!this.isEditable) return false;
    const item =
      dataOrItem instanceof Item
        ? dataOrItem
        : await Item.implementation.fromDropData(dataOrItem);
    if (!item) return false;

    if (item.parent?.id === this.actor.id) {
      return super._onDropItem(event, dataOrItem);
    }

    if (item.type === "arquetipo" || item.type === "trasfondo") {
      const existing = this.actor.items.filter((i) => i.type === item.type);
      if (existing.length > 0) {
        await this.actor.deleteEmbeddedDocuments(
          "Item",
          existing.map((i) => i.id)
        );
      }
      const itemData = item.toObject();
      if (item.type === "trasfondo") {
        itemData.system.usadoSesion = false;
      }
      const created = await this.actor.createEmbeddedDocuments("Item", [itemData]);
      ui.notifications?.info(
        game.i18n.format("CATTHULHU.Info.ItemAssigned", {
          item: item.name,
          actor: this.actor.name,
        })
      );
      return created;
    }

    return super._onDropItem(event, dataOrItem);
  }

  /* -------------------------------------------- */
  /*  Acciones de la hoja                         */
  /* -------------------------------------------- */

  static async _onEditImage(event, target) {
    const field = target.dataset.field || "img";
    const current = foundry.utils.getProperty(this.actor, field);
    const fp = new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current,
      callback: (path) => this.actor.update({ [field]: path }),
    });
    return fp.browse();
  }

  static async _onSetChuche(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.chuches.value;
    const next = idx === current ? idx - 1 : idx;
    await this.actor.update({ "system.chuches.value": Math.clamp(next, 0, 3) });
  }

  static async _onSetHerida(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.heridas.value;
    const next = idx === current ? idx - 1 : idx;
    await this.actor.update({ "system.heridas.value": Math.clamp(next, 0, 3) });
  }

  static async _onSetVida(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.vidas.value;
    const next = idx === current ? idx - 1 : idx;
    const clamped = Math.clamp(next, 0, 7);
    await this.actor.update({
      "system.vidas.value": clamped,
      "system.muerto": clamped === 0,
    });
  }

  static async _onPettingCure() {
    if (this.actor.system.chuches.value > 0) return;
    await this.actor.ganarChuche(1);
    const esMimiado = Boolean(this.actor.arquetipo?.system?.cariciasAuto);
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-petting",
      icon: CATTHULHU.ICONS.chuche,
      title: game.i18n.localize("CATTHULHU.PettingCure.Title"),
      subtitle: this.actor.name,
      body: esMimiado
        ? game.i18n.format("CATTHULHU.PettingCure.BodyMimiado", { name: this.actor.name })
        : game.i18n.format("CATTHULHU.PettingCure.Body", { name: this.actor.name }),
    });
  }

  static async _onHealWithLife() {
    if (this.actor.system.heridas.value <= 0) return;
    const ok = await this.actor.gastarVida(1);
    if (!ok) return;
    await this.actor.curarHerida(1);
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-life-heal",
      icon: CATTHULHU.ICONS.lifeActive,
      title: game.i18n.localize("CATTHULHU.Recovery.LifeTitle"),
      subtitle: this.actor.name,
      body: game.i18n.format("CATTHULHU.Recovery.LifeBody", { name: this.actor.name }),
    });
  }

  static async _onHealWithChuche() {
    if (this.actor.system.heridas.value <= 0) return;
    const ok = await this.actor.gastarChuche(1);
    if (!ok) return;
    await this.actor.curarHerida(1);
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-chuche-heal",
      icon: CATTHULHU.ICONS.chuche,
      title: game.i18n.localize("CATTHULHU.Recovery.ChucheTitle"),
      subtitle: this.actor.name,
      body: game.i18n.format("CATTHULHU.Recovery.ChucheBody", { name: this.actor.name }),
    });
  }

  static async _onRollChallenge(_event, target) {
    const defaultDifficulty = target.dataset.difficulty || "normal";
    return CatthulhuDialogs.openChallengeDialog(this.actor, { defaultDifficulty });
  }

  static async _onRollScuffle() {
    return CatthulhuDialogs.openScuffleDialog(this.actor);
  }

  static async _onRollPerception() {
    return CatthulhuRoller.roll({
      actor: this.actor,
      mode: "percepcion",
      motivo: game.i18n.localize("CATTHULHU.RollMode.Percepcion"),
    });
  }

  static async _onRollDeathsDoor() {
    return CatthulhuDialogs.openDeathsDoorDialog(this.actor);
  }

  static async _onToggleTrasfondoUsado() {
    const trasfondo = this.actor.trasfondo;
    if (!trasfondo) return;
    const next = !trasfondo.system.usadoSesion;
    await trasfondo.update({ "system.usadoSesion": next });
    if (next) {
      await CatthulhuChat.postEventCard({
        actor: this.actor,
        cssClass: "event-trasfondo",
        icon: trasfondo.img,
        title: `${game.i18n.localize("CATTHULHU.Background.UsedTitle")}: ${trasfondo.name}`,
        subtitle: this.actor.name,
        body:
          trasfondo.system.ventaja ||
          game.i18n.format("CATTHULHU.Background.UsedBody", { name: this.actor.name }),
      });
    }
  }

  static async _onPostItemToChat(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    let body = item.system.descripcion || "";
    if (item.type === "arquetipo" && item.system.siempre) {
      body = `<p><strong>${item.system.siempre}</strong></p>${body}`;
    } else if (item.type === "experiencia" && item.system.contextoGatet) {
      body = `<p><em>${item.system.contextoGatet}</em></p>${body}`;
    }
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-item",
      icon: item.img,
      title: item.name,
      subtitle: `${this.actor.name} · ${game.i18n.localize(`TYPES.Item.${item.type}`)}`,
      body: body || game.i18n.localize("CATTHULHU.Sheet.NoDescription"),
    });
  }

  static async _onOpenItem(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    item?.sheet?.render({ force: true });
  }

  static async _onDeleteItem(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    await item.delete();
  }

  static async _onCreateItem(_event, target) {
    const type = target.dataset.type || "experiencia";
    const defaultNames = {
      arquetipo: game.i18n.localize("CATTHULHU.Defaults.NewArchetype"),
      trasfondo: game.i18n.localize("CATTHULHU.Defaults.NewBackground"),
      experiencia: game.i18n.localize("CATTHULHU.Defaults.NewExperience"),
    };

    if (type === "arquetipo" || type === "trasfondo") {
      const existing = this.actor.items.filter((i) => i.type === type);
      if (existing.length > 0) {
        await this.actor.deleteEmbeddedDocuments(
          "Item",
          existing.map((i) => i.id)
        );
      }
    }

    const [created] = await this.actor.createEmbeddedDocuments("Item", [
      {
        name: defaultNames[type] ?? "Nuevo ítem",
        type,
      },
    ]);
    created?.sheet?.render({ force: true });
  }

  static async _onClearScents() {
    await this.actor.update({
      "system.marcado.cosa1": "",
      "system.marcado.cosa2": "",
      "system.marcado.cosa3": "",
      "system.marcado.glandulasVacias": false,
    });
  }

  static async _onReviveCat() {
    await this.actor.update({
      "system.muerto": false,
      "system.vidas.value": Math.max(1, this.actor.system.vidas.value),
    });
  }
}
