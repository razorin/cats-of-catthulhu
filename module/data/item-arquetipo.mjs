import { CATTHULHU } from "../config.mjs";

const { StringField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Arquetipos felinos (clases arrastrables).
 */
export class ArquetipoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      clave: new StringField({
        initial: "personalizado",
        choices: Object.keys(CATTHULHU.ARQUETIPOS_CLAVE),
      }),
      apodo: new StringField({ initial: "" }),
      siempre: new StringField({ initial: "" }),
      conFacilidad: new StringField({ initial: "" }),
      conSuerte: new StringField({ initial: "" }),
      actuaPrimero: new BooleanField({ initial: false }),
      exitoGaterio: new BooleanField({ initial: false }),
      cariciasAuto: new BooleanField({ initial: false }),
      sensibleSueno: new BooleanField({ initial: false }),
      descripcion: new HTMLField({ initial: "" }),
    };
  }
}
