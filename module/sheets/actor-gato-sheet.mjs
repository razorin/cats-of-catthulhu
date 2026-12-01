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
      pickArchetype: this._onPickArchetype,
      suggestBackground: this._onSuggestBackground,
      pickBackground: this._onPickBackground,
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

  /** Sustituye un ítem único (Arquetipo o Trasfondo) en el Actor a partir de un documento del compendio. */
  async _assignUniqueCompendiumItem(itemDoc) {
    const existing = this.actor.items.filter((i) => i.type === itemDoc.type);
    if (existing.length > 0) {
      await this.actor.deleteEmbeddedDocuments(
        "Item",
        existing.map((i) => i.id)
      );
    }
    const itemData = itemDoc.toObject();
    if (itemDoc.type === "trasfondo") {
      itemData.system.usadoSesion = false;
    }
    await this.actor.createEmbeddedDocuments("Item", [itemData]);
    ui.notifications?.info(
      game.i18n.format("CATTHULHU.Info.ItemAssigned", {
        item: itemDoc.name,
        actor: this.actor.name,
      })
    );
  }

  static _archetypeNameFromActor(actor) {
    const arch = actor.arquetipo;
    if (!arch) return null;
    const map = {
      bipedologo: "Bipedólogo",
      gatillo: "Gatillo",
      gatobata: "Gatóbata",
      mimiado: "Mimiado",
      profetaTigre: "Profeta Tigre",
    };
    return map[arch.system?.clave] ?? arch.name;
  }

  static async _onPickArchetype() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.arquetipos`);
    if (!pack) return;
    const allDocs = await pack.getDocuments();
    // En la ficha de Gato mostramos por defecto Nekonomicón, con selector para Lámparas de Gas, Gatos Grandes o Todos
    const docs = allDocs
      .filter((d) => !["perros", "furia"].includes(d.system?.ambientacion))
      .sort((a, b) => a.name.localeCompare(b.name));

    const settingOpts = [
      { id: "nekonomicon", label: game.i18n.localize("CATTHULHU.Setting.Nekonomicon") },
      { id: "lamparas", label: game.i18n.localize("CATTHULHU.Setting.Lamparas") },
      { id: "gatosGrandes", label: game.i18n.localize("CATTHULHU.Setting.GatosGrandes") },
      { id: "", label: game.i18n.localize("CATTHULHU.Picker.AllSettings") },
    ]
      .map((s) => `<option value="${s.id}" ${s.id === "nekonomicon" ? "selected" : ""}>${s.label}</option>`)
      .join("");

    const currentName = this.actor.arquetipo?.name ?? "";
    const rows = docs
      .map(
        (d) => `
        <button type="button" class="cat-picker-row ${d.name === currentName ? "is-selected" : ""}" data-pick-id="${d.id}" data-setting="${d.system?.ambientacion ?? "nekonomicon"}">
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
        title: game.i18n.localize("CATTHULHU.Picker.ArchetypeTitle"),
        icon: "fas fa-paw",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content: `
        <div class="cat-picker-filter">
          <label>${game.i18n.localize("CATTHULHU.Setting.Label")}</label>
          <select data-setting-filter>${settingOpts}</select>
        </div>
        <div class="cat-picker-list">${rows}</div>
      `,
      render: (_event, dialog) => {
        const el = dialog.element;
        const sel = el.querySelector("[data-setting-filter]");
        const apply = () => {
          const val = sel?.value ?? "";
          el.querySelectorAll("[data-pick-id]").forEach((btn) => {
            btn.style.display = !val || btn.dataset.setting === val ? "flex" : "none";
          });
        };
        sel?.addEventListener("change", apply);
        apply();

        el.querySelectorAll("[data-pick-id]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const chosen = docs.find((d) => d.id === btn.dataset.pickId);
            if (chosen) await this._assignUniqueCompendiumItem(chosen);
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

  static async _onSuggestBackground() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.historias-gatunas`);
    if (!pack) return;
    const docs = await pack.getDocuments();

    const archName = CatthulhuGatoSheet._archetypeNameFromActor(this.actor);
    const estilo = this.actor.system.estiloVida;
    const linaje = this.actor.system.tipoRaza;

    const exact = archName
      ? docs.find(
          (d) =>
            (d.system.ambientacion ?? "nekonomicon") === "nekonomicon" &&
            d.system.arquetipoSugerido === archName &&
            d.system.estiloVida === estilo &&
            d.system.tipoRaza === linaje
        )
      : null;

    if (exact) {
      await this._assignUniqueCompendiumItem(exact);
      return;
    }

    if (!archName) {
      ui.notifications?.info(game.i18n.localize("CATTHULHU.Picker.NoArchetypeHint"));
    }
    await CatthulhuGatoSheet._onPickBackground.call(this);
  }

  static async _onPickBackground() {
    const pack = game.packs.get(`${CATTHULHU.SYSTEM_ID}.historias-gatunas`);
    if (!pack) return;
    const docs = await pack.getDocuments();

    const archName = CatthulhuGatoSheet._archetypeNameFromActor(this.actor);
    const estilo = this.actor.system.estiloVida;
    const linaje = this.actor.system.tipoRaza;

    const estiloLabels = Object.fromEntries(
      Object.entries(CATTHULHU.ESTILOS_VIDA_TRASFONDO).map(([k, v]) => [k, game.i18n.localize(v)])
    );
    const linajeLabels = {
      cualquiera: game.i18n.localize("CATTHULHU.Any"),
      mestizo: game.i18n.localize("CATTHULHU.BreedType.Mestizo"),
      puraRaza: game.i18n.localize("CATTHULHU.BreedType.PuraRaza"),
    };

    const scoreDoc = (d) => {
      let s = 0;
      if ((d.system.ambientacion ?? "nekonomicon") === "nekonomicon") s += 8;
      if (archName && d.system.arquetipoSugerido === archName) s += 4;
      if (d.system.estiloVida === estilo) s += 2;
      if (d.system.tipoRaza === linaje) s += 1;
      return s;
    };

    const sorted = [...docs].sort((a, b) => {
      const diff = scoreDoc(b) - scoreDoc(a);
      return diff !== 0 ? diff : a.name.localeCompare(b.name);
    });

    const settingOptions = [
      { id: "nekonomicon", label: game.i18n.localize("CATTHULHU.Setting.Nekonomicon") },
      { id: "catsby", label: game.i18n.localize("CATTHULHU.Setting.Catsby") },
      { id: "codigo", label: game.i18n.localize("CATTHULHU.Setting.Codigo") },
      { id: "", label: game.i18n.localize("CATTHULHU.Picker.AllSettings") },
    ]
      .map((s) => `<option value="${s.id}" ${s.id === "nekonomicon" ? "selected" : ""}>${s.label}</option>`)
      .join("");

    const archList = ["", "Bipedólogo", "Gatillo", "Gatóbata", "Mimiado", "Profeta Tigre"];
    const filterOptions = archList
      .map(
        (a) =>
          `<option value="${a}" ${a === (archName ?? "") ? "selected" : ""}>${
            a || game.i18n.localize("CATTHULHU.Picker.AllArchetypes")
          }</option>`
      )
      .join("");

    const rows = sorted
      .map((d) => {
        const setting = d.system.ambientacion ?? "nekonomicon";
        const isExact =
          setting === "nekonomicon" &&
          archName &&
          d.system.arquetipoSugerido === archName &&
          d.system.estiloVida === estilo &&
          d.system.tipoRaza === linaje;
        const metaParts = [d.system.arquetipoSugerido || "—"];
        if (d.system.estiloVida && d.system.estiloVida !== "cualquiera") {
          metaParts.push(estiloLabels[d.system.estiloVida] ?? d.system.estiloVida);
        }
        if (d.system.tipoRaza && d.system.tipoRaza !== "cualquiera") {
          metaParts.push(linajeLabels[d.system.tipoRaza] ?? d.system.tipoRaza);
        }
        return `
        <button type="button" class="cat-picker-row ${isExact ? "is-exact" : ""}" data-pick-id="${d.id}" data-arch="${d.system.arquetipoSugerido ?? ""}" data-setting="${setting}">
          <img src="${d.img}" alt="" />
          <div class="cat-picker-info">
            <strong>${isExact ? "★ " : ""}${d.name}</strong>
            <span>${metaParts.join(" · ")}</span>
          </div>
        </button>`;
      })
      .join("");

    const { DialogV2 } = foundry.applications.api;
    await DialogV2.wait({
      window: {
        title: game.i18n.localize("CATTHULHU.Picker.BackgroundTitle"),
        icon: "fas fa-scroll",
      },
      classes: ["catthulhu", "catthulhu-dialog"],
      content: `
        <div class="cat-picker-filter-row">
          <div class="cat-picker-filter">
            <label>${game.i18n.localize("CATTHULHU.Setting.Label")}</label>
            <select data-setting-filter>${settingOptions}</select>
          </div>
          <div class="cat-picker-filter">
            <label>${game.i18n.localize("CATTHULHU.Picker.FilterByArchetype")}</label>
            <select data-arch-filter>${filterOptions}</select>
          </div>
        </div>
        <div class="cat-picker-list">${rows}</div>
      `,
      render: (_event, dialog) => {
        const el = dialog.element;
        const archSel = el.querySelector("[data-arch-filter]");
        const setSel = el.querySelector("[data-setting-filter]");
        const applyFilter = () => {
          const archVal = archSel?.value ?? "";
          const setVal = setSel?.value ?? "";
          el.querySelectorAll("[data-pick-id]").forEach((btn) => {
            const matchArch = !archVal || btn.dataset.arch === archVal || !btn.dataset.arch;
            const matchSet = !setVal || btn.dataset.setting === setVal;
            btn.style.display = matchArch && matchSet ? "flex" : "none";
          });
        };
        archSel?.addEventListener("change", applyFilter);
        setSel?.addEventListener("change", applyFilter);
        applyFilter();

        el.querySelectorAll("[data-pick-id]").forEach((btn) => {
          btn.addEventListener("click", async () => {
            const chosen = docs.find((d) => d.id === btn.dataset.pickId);
            if (chosen) await this._assignUniqueCompendiumItem(chosen);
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

  static async _onReviveCat() {
    await this.actor.update({
      "system.muerto": false,
      "system.vidas.value": Math.max(1, this.actor.system.vidas.value),
    });
  }
}
