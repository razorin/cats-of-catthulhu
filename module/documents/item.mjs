import { CATTHULHU } from "../config.mjs";

/**
 * Documento Item personalizado para Cats of Catthulhu (Arquetipo, Trasfondo, Experiencia).
 */
export class CatthulhuItem extends Item {
  /** @override */
  async _preCreate(data, options, user) {
    await super._preCreate(data, options, user);
    if (!data.img || data.img === "icons/svg/item-bag.svg") {
      const icon = CATTHULHU.ICONS[this.type] ?? CATTHULHU.ICONS.arquetipo;
      this.updateSource({ img: icon });
    }
  }

  /** Devuelve líneas no vacías de un campo de lista (Con facilidad / Con suerte). */
  static splitLines(text) {
    if (!text) return [];
    return String(text)
      .split(/\r?\n/)
      .map((line) => line.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);
  }
}
