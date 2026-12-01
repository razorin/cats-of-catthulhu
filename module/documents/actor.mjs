import { CATTHULHU } from "../config.mjs";

/**
 * Documento Actor personalizado para Cats of Catthulhu (Gato, Perro, Gato de Furia y Criatura/No-Gato).
 */
export class CatthulhuActor extends Actor {
  /** @override */
  async _preCreate(data, options, user) {
    await super._preCreate(data, options, user);
    const updates = {};

    if (!data.img || data.img === "icons/svg/mystery-man.svg") {
      updates.img = CATTHULHU.ICONS[this.type] ?? CATTHULHU.ICONS.gato;
    }

    if (this.isPlayableCharacter) {
      updates.prototypeToken = foundry.utils.mergeObject(
        {
          actorLink: true,
          disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
          displayName: CONST.TOKEN_DISPLAY_MODES.HOVER,
          displayBars: CONST.TOKEN_DISPLAY_MODES.HOVER,
          bar1: { attribute: "heridas" },
          bar2: { attribute: "chuches" },
        },
        data.prototypeToken ?? {}
      );
    } else if (this.type === "criatura") {
      updates.prototypeToken = foundry.utils.mergeObject(
        {
          actorLink: false,
          disposition: CONST.TOKEN_DISPOSITIONS.HOSTILE,
          displayName: CONST.TOKEN_DISPLAY_MODES.HOVER,
          displayBars: CONST.TOKEN_DISPLAY_MODES.HOVER,
          bar1: { attribute: "heridas" },
        },
        data.prototypeToken ?? {}
      );
    }

    if (Object.keys(updates).length > 0) {
      this.updateSource(updates);
    }
  }

  /** Indica si es un personaje jugador (Gato, Perro o Gato de Furia). */
  get isPlayableCharacter() {
    return ["gato", "perro", "furia"].includes(this.type);
  }

  /** Indica si el personaje dispone de la mecánica felina de las 7 Vidas. */
  get hasSevenLives() {
    return ["gato", "furia"].includes(this.type);
  }

  /** Arquetipo activo del personaje (primer ítem de tipo arquetipo). */
  get arquetipo() {
    return this.items.find((i) => i.type === "arquetipo") ?? null;
  }

  /** Trasfondo / Historia Gatuna activa del personaje. */
  get trasfondo() {
    return this.items.find((i) => i.type === "trasfondo") ?? null;
  }

  /** Experiencias ganadas por el personaje. */
  get experiencias() {
    return this.items.filter((i) => i.type === "experiencia");
  }

  /** Conjuros y Reliquias de Glamour (Los Gatos de Furia). */
  get glamours() {
    return this.items.filter((i) => i.type === "glamour");
  }

  /** Gasta una Chuche (si dispone de ellas). */
  async gastarChuche(cantidad = 1) {
    if (!this.isPlayableCharacter) return false;
    const actual = this.system.chuches.value;
    if (actual < cantidad) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.NoChuches"));
      return false;
    }
    await this.update({ "system.chuches.value": Math.max(0, actual - cantidad) });
    return true;
  }

  /** Gana una Chuche hasta el máximo de 3. */
  async ganarChuche(cantidad = 1) {
    if (!this.isPlayableCharacter) return false;
    const { value, max } = this.system.chuches;
    if (value >= max) {
      ui.notifications?.info(game.i18n.localize("CATTHULHU.Warnings.MaxChuches"));
      return false;
    }
    await this.update({ "system.chuches.value": Math.min(max, value + cantidad) });
    return true;
  }

  /**
   * Gasta una de las 7 vidas irremplazables (1.ª a 6.ª -> máximo hasta quedar en la 7.ª y última).
   * La 7.ª vida es la última; sacrificarla definitivamente corresponde al Destello de Gloria.
   */
  async gastarVida(cantidad = 1, { permitirUltima = false } = {}) {
    if (!this.hasSevenLives) return false;
    const actual = this.system.vidas.value;
    if (actual <= 0 || this.system.sinVidas) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.CatDeceased"));
      return false;
    }
    if (!permitirUltima && actual <= 1) {
      ui.notifications?.warn(game.i18n.localize("CATTHULHU.Warnings.LastLifeCannotSpend"));
      return false;
    }
    const nueva = Math.max(0, actual - cantidad);
    const updateData = { "system.vidas.value": nueva };
    if (nueva === 0) updateData["system.muerto"] = true;
    await this.update(updateData);
    return true;
  }

  /** Aplica heridas (0..3). Avisa si el personaje ya estaba Moribundo. */
  async sufrirHerida(cantidad = 1) {
    const actual = this.system.heridas.value;
    const max = this.system.heridas.max ?? 3;
    if (this.isPlayableCharacter && actual >= max) {
      await this.update({ "system.muerto": true });
      ui.notifications?.error(
        game.i18n.format("CATTHULHU.Warnings.MoribundDeath", { name: this.name })
      );
      return { died: true, heridas: max };
    }
    const nueva = Math.min(max, actual + cantidad);
    await this.update({ "system.heridas.value": nueva });
    return { died: false, heridas: nueva };
  }

  /** Cura heridas (mínimo 0). */
  async curarHerida(cantidad = 1) {
    const actual = this.system.heridas.value;
    if (actual <= 0) return false;
    await this.update({ "system.heridas.value": Math.max(0, actual - cantidad) });
    return true;
  }

  /** Sacrifica todas las vidas en un Destello de Gloria (solo felinos con 7 vidas). */
  async activarDestelloGloria() {
    if (!this.hasSevenLives) return false;
    await this.update({
      "system.vidas.value": 0,
      "system.muerto": true,
    });
    return true;
  }

  /** Reinicia recursos de inicio de sesión para un personaje jugador. */
  async reiniciarSesion({ curarHeridas = false } = {}) {
    if (!this.isPlayableCharacter) return;
    const updates = {
      "system.chuches.value": 1,
    };
    if (this.type === "gato") {
      updates["system.marcado.glandulasVacias"] = false;
    }
    if (this.type === "furia") {
      updates["system.valenciasPos"] = 0;
      updates["system.valenciasNeg"] = 0;
    }
    if (curarHeridas) {
      updates["system.heridas.value"] = 0;
    }
    await this.update(updates);

    const trasfondosUsados = this.items.filter(
      (i) => i.type === "trasfondo" && i.system.usadoSesion
    );
    if (trasfondosUsados.length > 0) {
      await this.updateEmbeddedDocuments(
        "Item",
        trasfondosUsados.map((t) => ({ _id: t.id, "system.usadoSesion": false }))
      );
    }
  }
}
