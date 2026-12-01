import { CATTHULHU } from "../config.mjs";

const { SchemaField, StringField, NumberField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Personajes Gato (PG).
 */
export class GatoData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      jugador: new StringField({ initial: "" }),
      otrosNombres: new StringField({ initial: "" }),
      estiloVida: new StringField({
        initial: "casero",
        choices: Object.keys(CATTHULHU.ESTILOS_VIDA),
      }),
      tipoRaza: new StringField({
        initial: "mestizo",
        choices: Object.keys(CATTHULHU.TIPOS_RAZA),
      }),
      raza: new StringField({ initial: "" }),
      caza: new StringField({
        initial: "diversion",
        choices: Object.keys(CATTHULHU.CAZA),
      }),
      descripcion: new SchemaField({
        colorPelaje: new StringField({ initial: "" }),
        longitudPelo: new StringField({
          initial: "corto",
          choices: Object.keys(CATTHULHU.LONGITUD_PELO),
        }),
        colorOjos: new StringField({ initial: "" }),
        voz: new StringField({ initial: "" }),
        sexo: new StringField({ initial: "" }),
        castrado: new BooleanField({ initial: false }),
        rasgos: new StringField({ initial: "" }),
      }),
      chuches: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 1 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 3, initial: 3 }),
      }),
      vidas: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 7, initial: 7 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 7, initial: 7 }),
      }),
      heridas: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 3, initial: 3 }),
      }),
      muerto: new BooleanField({ initial: false }),
      enBoca: new SchemaField({
        activo: new BooleanField({ initial: false }),
        objeto: new StringField({ initial: "" }),
      }),
      marcado: new SchemaField({
        cosa1: new StringField({ initial: "" }),
        cosa2: new StringField({ initial: "" }),
        cosa3: new StringField({ initial: "" }),
        glandulasVacias: new BooleanField({ initial: false }),
      }),
      historia: new HTMLField({ initial: "" }),
      notas: new HTMLField({ initial: "" }),
    };
  }

  /** @override */
  prepareDerivedData() {
    this.chuches.value = Math.clamp(this.chuches.value, 0, this.chuches.max);
    this.vidas.value = Math.clamp(this.vidas.value, 0, this.vidas.max);
    this.heridas.value = Math.clamp(this.heridas.value, 0, this.heridas.max);

    const woundInfo = CATTHULHU.ESTADOS_HERIDA[this.heridas.value] ?? CATTHULHU.ESTADOS_HERIDA[0];
    this.estadoHerida = woundInfo.id;
    this.estadoHeridaLabel = woundInfo.label;
    this.estadoHeridaDesc = woundInfo.desc;

    // En Cats of Catthulhu empiezas en tu 1.ª vida (7 restantes) y la 7.ª es la última (1 restante).
    this.vidaOrdinal = this.vidas.value > 0 ? 8 - this.vidas.value : 0;
    this.enUltimaVida = this.vidas.value === 1;
    this.sinVidas = this.vidas.value === 0 || this.muerto;
  }
}
