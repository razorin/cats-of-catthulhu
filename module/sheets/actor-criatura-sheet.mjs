import { CATTHULHU } from "../config.mjs";
import { buildSlots } from "../helpers/handlebars.mjs";
import { CatthulhuDialogs } from "../dice/dialogs.mjs";
import { CatthulhuRoller } from "../dice/roller.mjs";

const { api, sheets } = foundry.applications;
const { TextEditor } = foundry.applications.ux;

/**
 * Hoja de Criatura / No-Gato / Humano / Presa (PNJ) para Foundry VTT v14.
 */
export class CatthulhuCriaturaSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["catthulhu", "sheet", "actor", "criatura"],
    position: {
      width: 640,
      height: 620,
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
      setHerida: this._onSetHerida,
      rollScuffle: this._onRollScuffle,
      rollBipedCheck: this._onRollBipedCheck,
    },
  };

  static PARTS = {
    body: {
      template: "systems/cats-of-catthulhu/templates/actor/criatura-sheet.hbs",
      scrollable: [""],
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const actor = this.actor;
    const system = actor.system;

    const descripcionHTML = await TextEditor.implementation.enrichHTML(system.descripcion ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });
    const notasHTML = await TextEditor.implementation.enrichHTML(system.notas ?? "", {
      secrets: actor.isOwner,
      relativeTo: actor,
    });

    const tamanoInfo = CATTHULHU.TAMANOS_CRIATURA[system.tamano];

    return {
      ...context,
      actor,
      system,
      editable: this.isEditable,
      heridaSlots: buildSlots(system.heridas.value, system.heridas.max),
      woundStateLabel: game.i18n.localize(system.estadoHeridaLabel),
      naturalezaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.NATURALEZA_CRIATURA).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      tamanoOptions: Object.fromEntries(
        Object.entries(CATTHULHU.TAMANOS_CRIATURA).map(([k, v]) => [k, game.i18n.localize(v.label)])
      ),
      tamanoHint: tamanoInfo ? game.i18n.localize(tamanoInfo.hint) : "",
      descripcionHTML,
      notasHTML,
      icons: CATTHULHU.ICONS,
    };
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

  static async _onSetHerida(_event, target) {
    const idx = Number(target.dataset.index);
    const current = this.actor.system.heridas.value;
    const next = idx === current ? idx - 1 : idx;
    await this.actor.update({ "system.heridas.value": Math.clamp(next, 0, 3) });
  }

  static async _onRollScuffle() {
    return CatthulhuDialogs.openScuffleDialog(this.actor);
  }

  static async _onRollBipedCheck() {
    return CatthulhuRoller.roll({
      actor: this.actor,
      mode: "bipedos",
      motivo: game.i18n.format("CATTHULHU.GM.BipedosMotivo", { name: this.actor.name }),
    });
  }
}
