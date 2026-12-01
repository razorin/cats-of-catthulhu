import { CATTHULHU } from "../config.mjs";

const { StringField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Glamour de Los Gatos de Furia (Invocaciones, Rituales, Tomos y Reliquias).
 */
export class GlamourData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      tipo: new StringField({
        initial: "invocacion",
        choices: Object.keys(CATTHULHU.GLAMOUR_TIPOS),
      }),
      dificultad: new StringField({
        initial: "normal",
        choices: Object.keys(CATTHULHU.GLAMOUR_DIFICULTADES),
      }),
      gatetArquetipo: new StringField({ initial: "Hechicero" }),
      coste: new StringField({ initial: "" }),
      requiereTrocitos: new BooleanField({ initial: false }),
      consumido: new BooleanField({ initial: false }),
      resumen: new StringField({ initial: "" }),
      descripcion: new HTMLField({ initial: "" }),
    };
  }
}
