import { CATTHULHU } from "../config.mjs";

const { StringField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Historias Gatunas / Trasfondos (Nekonomicón, El Gran Catsby, El Código Catthulhu).
 */
export class TrasfondoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      ambientacion: new StringField({
        initial: "nekonomicon",
        choices: Object.keys(CATTHULHU.AMBIENTACIONES),
      }),
      estiloVida: new StringField({
        initial: "cualquiera",
        choices: Object.keys(CATTHULHU.ESTILOS_VIDA_TRASFONDO),
      }),
      tipoRaza: new StringField({
        initial: "cualquiera",
        choices: ["cualquiera", "mestizo", "puraRaza"],
      }),
      arquetipoSugerido: new StringField({ initial: "" }),
      ventaja: new StringField({ initial: "" }),
      usadoSesion: new BooleanField({ initial: false }),
      descripcion: new HTMLField({ initial: "" }),
    };
  }
}
