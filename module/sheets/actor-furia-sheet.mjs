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
 * Hoja de Personaje Gato de Furia (Libro III: Mundos de Catthulhu — Los Gatos de Furia).
 * ApplicationV2 nativa con pestañas de Ficha, Corte & Porfolio, Glamour & Aventuras, y Chuleta.
 */
export class CatthulhuFuriaSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["catthulhu", "sheet", "actor", "furia"],
    position: {
      width: 860,
      height: 800,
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
      setValenciaPos: this._onSetValenciaPos,
      setValenciaNeg: this._onSetValenciaNeg,
      pettingCure: this._onPettingCure,
      healWithLife: this._onHealWithLife,
      healWithChuche: this._onHealWithChuche,
      rollChallenge: this._onRollChallenge,
      rollScuffle: this._onRollScuffle,
      rollPerception: this._onRollPerception,
      rollDeathsDoor: this._onRollDeathsDoor,
      castGlamour: this._onCastGlamour,
      toggleGlamourConsumido: this._onToggleGlamourConsumido,
      pickGlamour: this._onPickGlamour,
      pickArchetype: this._onPickArchetype,
      postItemToChat: this._onPostItemToChat,
      openItem: this._onOpenItem,
      deleteItem: this._onDeleteItem,
      createItem: this._onCreateItem,
      reviveCat: this._onReviveCat,
    },
  };

  static PARTS = {
    header: {
      template: "systems/cats-of-catthulhu/templates/actor/furia-header.hbs",
    },
    tabs: {
      template: "systems/cats-of-catthulhu/templates/actor/gato-tabs.hbs",
    },
    ficha: {
      template: "systems/cats-of-catthulhu/templates/actor/furia-ficha.hbs",
      scrollable: [""],
    },
    corte: {
      template: "systems/cats-of-catthulhu/templates/actor/furia-corte.hbs",
      scrollable: [""],
    },
    glamour: {
      template: "systems/cats-of-catthulhu/templates/actor/furia-glamour.hbs",
      scrollable: [""],
    },
    chuleta: {
      template: "systems/cats-of-catthulhu/templates/actor/furia-chuleta.hbs",
      scrollable: [""],
    },
  };

  static TABS = {
    primary: {
      initial: "ficha",
      tabs: [
        { id: "ficha", label: "CATTHULHU.Sheet.Tabs.Ficha", icon: "fas fa-cat" },
        { id: "corte", label: "CATTHULHU.Furia.Tabs.Corte", icon: "fas fa-crown" },
        { id: "glamour", label: "CATTHULHU.Furia.Tabs.Glamour", icon: "fas fa-hat-wizard" },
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
    const experiencias = actor.experiencias;
    const glamours = actor.glamours.map((g) => ({
      id: g.id,
      name: g.name,
      img: g.img,
      system: g.system,
      tipoLabel: game.i18n.localize(CATTHULHU.GLAMOUR_TIPOS[g.system.tipo] ?? CATTHULHU.GLAMOUR_TIPOS.invocacion),
      diffLabel: game.i18n.localize(CATTHULHU.GLAMOUR_DIFICULTADES[g.system.dificultad] ?? CATTHULHU.GLAMOUR_DIFICULTADES.normal),
    }));

    const chucheSlots = buildSlots(system.chuches.value, system.chuches.max);
    const heridaSlots = buildSlots(system.heridas.value, system.heridas.max);
    const vidaSlots = buildSlots(system.vidas.value, system.vidas.max);
    const valenciaPosSlots = buildSlots(system.valenciasPos, 3);
    const valenciaNegSlots = buildSlots(system.valenciasNeg, 3);

    const historiaHTML = await TextEditor.implementation.enrichHTML(system.historia ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });
    const notasHTML = await TextEditor.implementation.enrichHTML(system.notas ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });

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
      arquetipoFacilidad: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conFacilidad) : [],
      arquetipoSuerte: arquetipo ? CatthulhuItem.splitLines(arquetipo.system.conSuerte) : [],
      experiencias,
      glamours,
      chucheSlots,
      heridaSlots,
      vidaSlots,
      valenciaPosSlots,
      valenciaNegSlots,
      vidaEstadoLabel,
      woundStateLabel: game.i18n.localize(system.estadoHeridaLabel),
      woundStateDesc: game.i18n.localize(system.estadoHeridaDesc),
      estatusLabel: game.i18n.localize(system.estatusLabel),
      estatusDesc: game.i18n.localize(system.estatusDesc),
      famaLabel: game.i18n.localize(system.famaLabel),
      corteLabel: game.i18n.localize(system.corteLabel),
      canPettingCure: getSetting("rulePettingCure", true) && system.chuches.value === 0,
      corteOptions: Object.fromEntries(
        Object.entries(CATTHULHU.FURIA_CORTES).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      estatusOptions: Object.fromEntries(
        CATTHULHU.FURIA_ESTATUS.map((s) => [String(s.level), `${s.level} · ${game.i18n.localize(s.label)}`])
      ),
      estatusSelected: String(system.estatus),
      famaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.FURIA_FAMA).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      riquezaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.FURIA_RIQUEZA).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      alasOptions: Object.fromEntries(
        Object.entries(CATTHULHU.FURIA_ALAS).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      longitudPeloOptions: Object.fromEntries(
        Object.entries(CATTHULHU.LONGITUD_PELO).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      batallaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.FURIA_BATALLA).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      mecenasList: CATTHULHU.FURIA_MECENAS,
      estatusTable: CATTHULHU.FURIA_ESTATUS.map((s) => ({
        level: s.level,
        label: game.i18n.localize(s.label),
        desc: game.i18n.localize(s.desc),
      })),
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
    if (["ficha", "corte", "glamour", "chuleta"].includes(partId)) {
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

    if (item.type === "arquetipo") {
      const existing = this.actor.items.filter((i) => i.type === "arquetipo");
      if (existing.length > 0) {
        await this.actor.deleteEmbeddedDocuments("Item", existing.map((i) => i.id));
      }
      const created = await this.actor.createEmbeddedDocuments("Item", [item.toObject()]);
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

  static async _onSetValenciaPos(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.valenciasPos;
    const next = idx === current ? idx - 1 : idx;
    const updates = { "system.valenciasPos": Math.clamp(next, 0, 3) };
    if (next >= 3 && this.actor.system.fama === "estable" && this.actor.system.riqueza !== "pobreza") {
      updates["system.fama"] = "enAlza";
      ui.notifications?.info(game.i18n.format("CATTHULHU.Furia.FameRisingNotify", { name: this.actor.name }));
    }
    await this.actor.update(updates);
  }

  static async _onSetValenciaNeg(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.valenciasNeg;
    const next = idx === current ? idx - 1 : idx;
    const updates = { "system.valenciasNeg": Math.clamp(next, 0, 3) };
    if (next >= 3 && this.actor.system.fama === "estable") {
      updates["system.fama"] = "enDeclive";
      ui.notifications?.warn(game.i18n.format("CATTHULHU.Furia.FameFallingNotify", { name: this.actor.name }));
    }
    await this.actor.update(updates);
  }

  static async _onPettingCure() {
    if (this.actor.system.chuches.value > 0) return;
    await this.actor.ganarChuche(1);
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-petting",
      icon: CATTHULHU.ICONS.chuche,
      title: game.i18n.localize("CATTHULHU.PettingCure.Title"),
      subtitle: this.actor.name,
      body: game.i18n.format("CATTHULHU.PettingCure.Body", { name: this.actor.name }),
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

  static async _onCastGlamour(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;

    const tipoLabel = game.i18n.localize(CATTHULHU.GLAMOUR_TIPOS[item.system.tipo] ?? CATTHULHU.GLAMOUR_TIPOS.invocacion);
    const diffLabel = game.i18n.localize(CATTHULHU.GLAMOUR_DIFICULTADES[item.system.dificultad] ?? CATTHULHU.GLAMOUR_DIFICULTADES.normal);
    const parts = [];
    if (item.system.coste) parts.push(`<strong>${game.i18n.localize("CATTHULHU.Glamour.Cost")}:</strong> ${item.system.coste}`);
    if (item.system.requiereTrocitos) parts.push(`<strong>${game.i18n.localize("CATTHULHU.Glamour.RequiresTrocitos")}</strong>`);
    if (item.system.gatetArquetipo) parts.push(`<strong>GATET:</strong> ${item.system.gatetArquetipo}`);

    const body = `${parts.length ? `<p>${parts.join(" · ")}</p>` : ""}${item.system.descripcion || item.system.resumen || ""}`;
    await CatthulhuChat.postEventCard({
      actor: this.actor,
      cssClass: "event-glamour",
      icon: item.img,
      title: `${item.name} (${tipoLabel})`,
      subtitle: `${this.actor.name} · ${game.i18n.localize(this.actor.system.estatusLabel)}`,
      body,
      footer: `${game.i18n.localize("CATTHULHU.Glamour.Difficulty")}: ${diffLabel}`,
    });

    if (["normal", "dificil", "extremo"].includes(item.system.dificultad) && !this.actor.system.sinVidas) {
      await CatthulhuDialogs.openChallengeDialog(this.actor, {
        defaultDifficulty: item.system.dificultad,
      });
    }
  }

  static async _onToggleGlamourConsumido(_event, target) {
    const item = this.actor.items.get(target.dataset.itemId);
    if (!item) return;
    await item.update({ "system.consumido": !item.system.consumido });
  }

  static async _onPickGlamour() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.glamour-furia`);
    if (!pack) return;
    const docs = (await pack.getDocuments()).sort((a, b) => a.name.localeCompare(b.name));

    const typeFilterOpts = [
      `<option value="">${game.i18n.localize("CATTHULHU.Glamour.AllTypes")}</option>`,
      ...Object.entries(CATTHULHU.GLAMOUR_TIPOS).map(
        ([k, v]) => `<option value="${k}">${game.i18n.localize(v)}</option>`
      ),
    ].join("");

    const rows = docs
      .map((d) => {
        const tipoLbl = game.i18n.localize(CATTHULHU.GLAMOUR_TIPOS[d.system.tipo] ?? CATTHULHU.GLAMOUR_TIPOS.invocacion);
        return `
        <button type="button" class="cat-picker-row" data-pick-id="${d.id}" data-glamour-type="${d.system.tipo}">
          <img src="${d.img}" alt="" />
          <div class="cat-picker-info">
            <strong>${d.name} <em>(${tipoLbl})</em></strong>
            <span>${d.system.resumen || d.system.coste || ""}</span>
          </div>
        </button>`;
      })
      .join("");

    const { DialogV2 } = foundry.applications.api;
    await DialogV2.wait({
      window: {
        title: game.i18n.localize("CATTHULHU.Glamour.PickTitle"),
        icon: "fas fa-hat-wizard",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content: `
        <div class="cat-picker-filter">
          <label>${game.i18n.localize("CATTHULHU.Glamour.TypeLabel")}</label>
          <select data-type-filter>${typeFilterOpts}</select>
        </div>
        <div class="cat-picker-list">${rows}</div>
      `,
      render: (_event, dialog) => {
        const el = dialog.element;
        const select = el.querySelector("[data-type-filter]");
        const apply = () => {
          const v = select?.value ?? "";
          el.querySelectorAll("[data-pick-id]").forEach((btn) => {
            btn.style.display = !v || btn.dataset.glamourType === v ? "flex" : "none";
          });
        };
        select?.addEventListener("change", apply);
        el.querySelectorAll("[data-pick-id]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const chosen = docs.find((d) => d.id === btn.dataset.pickId);
            if (chosen) {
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

  static async _onPickArchetype() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.arquetipos`);
    if (!pack) return;
    const allDocs = await pack.getDocuments();
    const docs = allDocs
      .filter((d) => d.system?.ambientacion === "furia")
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
        title: game.i18n.localize("CATTHULHU.Furia.PickArchetypeTitle"),
        icon: "fas fa-crown",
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
      experiencia: game.i18n.localize("CATTHULHU.Defaults.NewExperience"),
      glamour: game.i18n.localize("CATTHULHU.Defaults.NewGlamour"),
    };
    if (type === "arquetipo") {
      const existing = this.actor.items.filter((i) => i.type === "arquetipo");
      if (existing.length > 0) {
        await this.actor.deleteEmbeddedDocuments("Item", existing.map((i) => i.id));
      }
    }
    const [created] = await this.actor.createEmbeddedDocuments("Item", [
      { name: defaultNames[type] ?? "Nuevo ítem", type },
    ]);
    created?.sheet?.render({ force: true });
  }

  static async _onReviveCat() {
    await this.actor.update({
      "system.muerto": false,
      "system.vidas.value": Math.max(1, this.actor.system.vidas.value),
    });
  }
}
