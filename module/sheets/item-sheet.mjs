import { CATTHULHU } from "../config.mjs";

const { api, sheets } = foundry.applications;
const { TextEditor } = foundry.applications.ux;

/**
 * Hoja unificada ApplicationV2 para Arquetipos, Historias Gatunas, Experiencias y Glamour.
 */
export class CatthulhuItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["catthulhu", "sheet", "item"],
    position: {
      width: 580,
      height: 600,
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
    },
  };

  static PARTS = {
    body: {
      template: "systems/cats-of-catthulhu/templates/item/item-sheet.hbs",
      scrollable: [""],
    },
  };

  /** @override */
  async _prepareContext(options) {
    const context = await super._prepareContext(options);
    const item = this.item;
    const system = item.system;

    const descripcionHTML = await TextEditor.implementation.enrichHTML(system.descripcion ?? "", {
      secrets: item.isOwner,
      relativeTo: item,
    });

    return {
      ...context,
      item,
      system,
      editable: this.isEditable,
      typeLabel: game.i18n.localize(`TYPES.Item.${item.type}`),
      descripcionHTML,
      ambientacionOptions: Object.fromEntries(
        Object.entries(CATTHULHU.AMBIENTACIONES).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      arquetipoClaveOptions: Object.fromEntries(
        Object.entries(CATTHULHU.ARQUETIPOS_CLAVE).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      estiloVidaOptions: Object.fromEntries(
        Object.entries(CATTHULHU.ESTILOS_VIDA_TRASFONDO).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      tipoRazaOptions: {
        cualquiera: game.i18n.localize("CATTHULHU.Any"),
        ...Object.fromEntries(
          Object.entries(CATTHULHU.TIPOS_RAZA).map(([k, v]) => [k, game.i18n.localize(v.label)])
        ),
      },
      glamourTipoOptions: Object.fromEntries(
        Object.entries(CATTHULHU.GLAMOUR_TIPOS).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      glamourDiffOptions: Object.fromEntries(
        Object.entries(CATTHULHU.GLAMOUR_DIFICULTADES).map(([k, v]) => [k, game.i18n.localize(v)])
      ),
      icons: CATTHULHU.ICONS,
    };
  }

  static async _onEditImage(_event, target) {
    const field = target.dataset.field || "img";
    const current = foundry.utils.getProperty(this.item, field);
    const fp = new foundry.applications.apps.FilePicker.implementation({
      type: "image",
      current,
      callback: (path) => this.item.update({ [field]: path }),
    });
    return fp.browse();
  }
}
