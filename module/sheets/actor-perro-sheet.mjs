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
 * Hoja de Personaje Perro (Libro II: El Libro de los Perros — ApplicationV2 nativa de Foundry v14).
 */
export class CatthulhuPerroSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["catthulhu", "sheet", "actor", "perro"],
    position: {
      width: 840,
      height: 760,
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
      pettingCure: this._onPettingCure,
      healWithChuche: this._onHealWithChuche,
      toggleDeceased: this._onToggleDeceased,
      rollChallenge: this._onRollChallenge,
      rollScuffle: this._onRollScuffle,
      rollPerception: this._onRollPerception,
      toggleTrasfondoUsado: this._onToggleTrasfondoUsado,
      postItemToChat: this._onPostItemToChat,
      openItem: this._onOpenItem,
      deleteItem: this._onDeleteItem,
      createItem: this._onCreateItem,
      pickArchetype: this._onPickArchetype,
    },
  };

  static PARTS = {
    header: {
      template: "systems/cats-of-catthulhu/templates/actor/perro-header.hbs",
    },
    tabs: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-tabs.hbs",
    },
    ficha: {
      template: "systems/cats-of-catthulhu/templates/actor/perro-ficha.hbs",
      scrollable: [""],
    },
    aventuras: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-aventuras.hbs",
      scrollable: [""],
    },
    chuleta: {
      template: "systems/cats-of-catthulhu/templates/actor/perro-chuleta.hbs",
      scrollable: [""],
    },
  };

  static TABS = {
    primary: {
      initial: "ficha",
      tabs: [
        { id: "ficha", label: "CATTHULHU.Sheet.Tabs.Ficha", icon: "fas fa-dog" },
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

    const estiloVidaInfo = CATTHULHU.PERRO_ESTILOS_VIDA[system.estiloVida];
    const tipoRazaInfo = CATTHULHU.PERRO_TIPOS_RAZA[system.tipoRaza];
    const pelajeInfo = CATTHULHU.PERRO_PELAJE[system.descripcion.tipoPelaje];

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

    return {
      ...context,
      actor,
      system,
      editable: this.isEditable,
      arquetipo,
      arquetipoFacilidad: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conFacilidad) : [],
      arquetipoSuerte: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conSuerte) : [],
      trasfondo,
      trasfondoDescHTML,
      experiencias,
      chucheSlots,
      heridaSlots,
      woundStateLabel: game.i18n.localize(system.estadoHeridaLabel),
      woundStateDesc: game.i18n.localize(system.estadoHeridaDesc),
      canPettingCure: getSetting("rulePettingCure", true) && system.chuches.value === 0,
      estilosVidaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.PERRO_ESTILOS_VIDA).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      tiposRazaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.PERRO_TIPOS_RAZA).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      tipoPelajeOptions: Object.fromEntries(
        Object.entries(CATTHULHU.PERRO_PELAJE).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      gorronearOptions: Object.fromEntries(
        Object.entries(CATTHULHU.PERRO_GORRONEAR).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      estiloVidaHint: estiloVidaInfo ? game.i18n.localize(estiloVidaInfo.hint) : "",
      tipoRazaHint: tipoRazaInfo ? game.i18n.localize(tipoRazaInfo.hint) : "",
      tipoPelajeHint: pelajeInfo ? game.i18n.localize(pelajeInfo.hint) : "",
      historiaHTML,
      notasHTML,
      efectosGaterio: Object.values(CATTHULHU.EFECTOS_GATERIO).map((e) => ({
        ...e,
        labelText: game.i18n.localize(e.label),
        shortText: game.i18n.localize(e.short),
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

  /** @override */
  async _onDropItem(event, dataOrItem) {
    if (!this.isEditable) return false;
    const item =
      dataOrItem instanceof Item
        ? dataOrItem
        : await Item.implementation.fromDropData(dataOrItem);
    if (!item) return false;
    if (item.parent?.id === this.actor.id) return super._onDropItem(event, dataOrItem);

    if (item.type === "arquetipo" || item.type === "trasfondo") {
      const existing = this.actor.items.filter((i) => i.type === item.type);
      if (existing.length > 0) {
        await this.actor.deleteEmbeddedDocuments("Item", existing.map((i) => i.id));
      }
      const itemData = item.toObject();
      if (item.type === "trasfondo") itemData.system.usadoSesion = false;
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

  static async _onEditImage(_event, target) {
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

  static async _onPettingCure() {
    if (this.actor.system.chuches.value > 0) return;
    await this.actor.ganarChuche(1);
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-petting",
      icon: CATTHULHU.ICONS.bone,
      title: game.i18n.localize("CATTHULHU.PettingCure.Title"),
      subtitle: this.actor.name,
      body: game.i18n.format("CATTHULHU.Dog.PettingBody", { name: this.actor.name }),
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
      icon: CATTHULHU.ICONS.bone,
      title: game.i18n.localize("CATTHULHU.Recovery.ChucheTitle"),
      subtitle: this.actor.name,
      body: game.i18n.format("CATTHULHU.Recovery.ChucheBody", { name: this.actor.name }),
    });
  }

  static async _onToggleDeceased() {
    await this.actor.update({ "system.muerto": !this.actor.system.muerto });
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

  static async _onToggleTrasfondoUsado() {
    const trasfondo = this.actor.trasfondo;
    if (!trasfondo) return;
    await trasfondo.update({ "system.usadoSesion": !trasfondo.system.usadoSesion });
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
    this.actor.items.get(target.dataset.itemId)?.sheet?.render({ force: true });
  }

  static async _onDeleteItem(_event, target) {
    await this.actor.items.get(target.dataset.itemId)?.delete();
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
        await this.actor.deleteEmbeddedDocuments("Item", existing.map((i) => i.id));
      }
    }
    const [created] = await this.actor.createEmbeddedDocuments("Item", [
      { name: defaultNames[type] ?? "Nuevo ítem", type },
    ]);
    created?.sheet?.render({ force: true });
  }

  static async _onPickArchetype() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.arquetipos`);
    if (!pack) return;
    const allDocs = await pack.getDocuments();
    const docs = allDocs
      .filter((d) => d.system?.ambientacion === "perros")
      .sort((a, b) => a.name.localeCompare(b.name));

    const currentName = this.actor.arquetipo?.name ?? "";
    const rows = docs
      .map(
        (d) => `
        <button type="button" class="cat-picker-row ${d.name === currentName ? "is-selected" : ""}" data-pick-id="${d.id}">
          <img src="${d.img}" alt="" />
          <div class="cat-picker-info">
            <strong>${d.name}${d.system.apodo ? ` <em>(${d.system.apodo})</em>` : ""}</strong>
            <span>${d.system.siempre ?? ""}</span>
          </div>
        </button>`
      )
      .join("");

    const { DialogV2 } = foundry.applications.api;
    await DialogV2.wait({
      window: {
        title: game.i18n.localize("CATTHULHU.Dog.PickArchetypeTitle"),
        icon: "fas fa-dog",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content: `<div class="cat-picker-list">${rows}</div>`,
      render: (_event, dialog) => {
        dialog.element.querySelectorAll("[data-pick-id]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const chosen = docs.find((d) => d.id === btn.dataset.pickId);
            if (chosen) {
              const existing = this.actor.items.filter((i) => i.type === "arquetipo");
              if (existing.length > 0) {
                await this.actor.deleteEmbeddedDocuments("Item", existing.map((i) => i.id));
              }
              await this.actor.createEmbeddedDocuments("Item", [chosen.toObject()]);
              ui.notifications?.info(
                game.i18n.format("CATTHULHU.Info.ItemAssigned", {
                  item: chosen.name,
                  actor: this.actor.name,
                })
              );
            }
            dialog.close();
          });
        });
      },
      buttons: [
        {
          action: "cancel",
          label: game.i18n.localize("CATTHULHU.Dialog.Cancel"),
          icon: "fas fa-times",
        },
      ],
    });
  }
}
