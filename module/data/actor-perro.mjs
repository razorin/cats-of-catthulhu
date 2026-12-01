import { CATTHULHU } from "../config.mjs";

const { SchemaField, StringField, NumberField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Personajes Perro (Libro II: Unaussprechlichen Katzen — El Libro de los Perros).
 * A diferencia de los gatos, los perros tienen una sola vida, gorronean en lugar de cazar,
 * reconocen palabras clave del Habla humana y tienen su propio pelaje y linaje (Chucho / Pura raza).
 */
export class PerroData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      otrosNombres: new StringField({ initial: "" }),
      estiloVida: new StringField({
        initial: "casero",
        choices: Object.keys(CATTHULHU.PERRO_ESTILOS_VIDA),
      }),
      tipoRaza: new StringField({
        initial: "chucho",
        choices: Object.keys(CATTHULHU.PERRO_TIPOS_RAZA),
      }),
      raza: new StringField({ initial: "" }),
      gorronear: new StringField({
        initial: "diversion",
        choices: Object.keys(CATTHULHU.PERRO_GORRONEAR),
      }),
      hablaHumana: new StringField({ initial: "" }),
      rolManada: new StringField({ initial: "" }),
      descripcion: new SchemaField({
        colorPelaje: new StringField({ initial: "" }),
        tipoPelaje: new StringField({
          initial: "muyCorto",
          choices: Object.keys(CATTHULHU.PERRO_PELAJE),
        }),
        colorOjos: new StringField({ initial: "" }),
        ladrido: new StringField({ initial: "" }),
        sexo: new StringField({ initial: "" }),
        castrado: new BooleanField({ initial: false }),
        rasgos: new StringField({ initial: "" }),
      }),
      chuches: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 1 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 3, initial: 3 }),
      }),
      heridas: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 3, initial: 3 }),
      }),
      muerto: new BooleanField({ initial: false }),
      historia: new HTMLField({ initial: "" }),
      notas: new HTMLField({ initial: "" }),
    };
  }

  /** @override */
  prepareDerivedData() {
    this.chuches.value = Math.clamp(this.chuches.value, 0, this.chuches.max);
    this.heridas.value = Math.clamp(this.heridas.value, 0, this.heridas.max);

    const woundInfo = CATTHULHU.ESTADOS_HERIDA[this.heridas.value] ?? CATTHULHU.ESTADOS_HERIDA[0];
    this.estadoHerida = woundInfo.id;
    this.estadoHeridaLabel = woundInfo.label;
    this.estadoHeridaDesc = woundInfo.desc;

    // Los perros no tienen 7 vidas: si mueren, quedan fallecidos hasta ser revividos por el Paseador.
    this.sinVidas = Boolean(this.muerto);
  }
}
