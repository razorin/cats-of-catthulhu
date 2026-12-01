/**
 * Término de dado personalizado de Foundry VTT v14: Dado de Gato (dG).
 * Permite escribir fórmulas como `2dg`, `3dg` o `1dg` en el chat y en el motor.
 * Caras 1-2: Gatito Triste (fallo para gatos).
 * Caras 3-6: Gatito Feliz (éxito para gatos).
 */
export function createCatDieClass() {
  const DieBase = foundry.dice.terms.Die;

  return class CatDie extends DieBase {
    constructor(termData = {}) {
      termData.faces = 6;
      super(termData);
    }

    /** @override */
    static DENOMINATION = "g";

    /** @override */
    get total() {
      if (!this._evaluated) return undefined;
      return this.results.reduce((acc, r) => {
        if (!r.active) return acc;
        return acc + (r.result >= 3 ? 1 : 0);
      }, 0);
    }

    /** @override */
    getResultLabel(result) {
      return result.result >= 3 ? `😺 (${result.result})` : `😿 (${result.result})`;
    }
  };
}
