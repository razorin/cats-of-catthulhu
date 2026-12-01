const { StringField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Historias Gatunas / Trasfondos (arrastrables y editables).
 */
export class TrasfondoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      estiloVida: new StringField({
        initial: "cualquiera",
        choices: ["cualquiera", "salvaje", "casero", "concurso"],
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
