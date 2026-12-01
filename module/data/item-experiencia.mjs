const { StringField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Experiencias ganadas tras sobrevivir a aventuras.
 */
export class ExperienciaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      origen: new StringField({ initial: "" }),
      contextoGatet: new StringField({ initial: "" }),
      descripcion: new HTMLField({ initial: "" }),
    };
  }
}
