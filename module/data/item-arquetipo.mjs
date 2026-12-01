import { CATTHULHU } from "../config.mjs";

const { StringField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Arquetipos y Especies jugables (clases arrastrables de todos los libros).
 */
export class ArquetipoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ambientacion: new StringField({
        initial: "nekonomicon",
        choices: Object.keys(CATTHULHU.AMBIENTACIONES),
      }),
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
