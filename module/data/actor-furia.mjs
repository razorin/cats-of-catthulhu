import { CATTHULHU } from "../config.mjs";

const { SchemaField, StringField, NumberField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Personajes Gato de Furia (Libro III: Mundos de Catthulhu — Los Gatos de Furia).
 * Incorpora Estatus (0..6), Fama, Valencias de sesión {+}/{-}, Riqueza/Pobreza, Corte Seelie/Unseelie,
 * Mecenas, Porfolio (Parafernalia, Sirvientes, Séquito, Favores), Alas, Rango militar y Glamour.
 */
export class FuriaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      titulo: new StringField({ initial: "" }),
      otrosNombres: new StringField({ initial: "" }),
      corte: new StringField({
        initial: "seelie",
        choices: Object.keys(CATTHULHU.FURIA_CORTES),
      }),
      estatus: new NumberField({ required: true, integer: true, min: 0, max: 6, initial: 1 }),
      fama: new StringField({
        initial: "estable",
        choices: Object.keys(CATTHULHU.FURIA_FAMA),
      }),
      riqueza: new StringField({
        initial: "normal",
        choices: Object.keys(CATTHULHU.FURIA_RIQUEZA),
      }),
      valenciasPos: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
      valenciasNeg: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
      sesionesRacha: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
      desterrado: new BooleanField({ initial: false }),
      identidadOculta: new StringField({ initial: "" }),
      mecenas: new StringField({ initial: "" }),
      descripcion: new SchemaField({
        colorPelaje: new StringField({ initial: "" }),
        longitudPelo: new StringField({
          initial: "corto",
          choices: Object.keys(CATTHULHU.LONGITUD_PELO),
        }),
        colorOjos: new StringField({ initial: "" }),
        voz: new StringField({ initial: "" }),
        sexo: new StringField({ initial: "" }),
        alas: new StringField({
          initial: "ninguna",
          choices: Object.keys(CATTHULHU.FURIA_ALAS),
        }),
        mascara: new StringField({ initial: "" }),
        rasgos: new StringField({ initial: "" }),
      }),
      porfolio: new SchemaField({
        parafernalia: new StringField({ initial: "" }),
        sirvientes: new StringField({ initial: "" }),
        sequito: new StringField({ initial: "" }),
        favores: new StringField({ initial: "" }),
        filacteria: new StringField({ initial: "" }),
      }),
      militar: new SchemaField({
        rango: new StringField({ initial: "" }),
        experienciaBatalla: new StringField({
          initial: "ninguna",
          choices: Object.keys(CATTHULHU.FURIA_BATALLA),
        }),
        heridasCarismaticas: new StringField({ initial: "" }),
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
      historia: new HTMLField({ initial: "" }),
      notas: new HTMLField({ initial: "" }),
    };
  }

  /** @override */
  prepareDerivedData() {
    this.chuches.value = Math.clamp(this.chuches.value, 0, this.chuches.max);
    this.vidas.value = Math.clamp(this.vidas.value, 0, this.vidas.max);
    this.heridas.value = Math.clamp(this.heridas.value, 0, this.heridas.max);
    this.estatus = Math.clamp(this.estatus, 0, 6);
    this.valenciasPos = Math.clamp(this.valenciasPos, 0, 3);
    this.valenciasNeg = Math.clamp(this.valenciasNeg, 0, 3);
    this.sesionesRacha = Math.clamp(this.sesionesRacha, 0, 3);

    const woundInfo = CATTHULHU.ESTADOS_HERIDA[this.heridas.value] ?? CATTHULHU.ESTADOS_HERIDA[0];
    this.estadoHerida = woundInfo.id;
    this.estadoHeridaLabel = woundInfo.label;
    this.estadoHeridaDesc = woundInfo.desc;

    this.vidaOrdinal = this.vidas.value > 0 ? 8 - this.vidas.value : 0;
    this.enUltimaVida = this.vidas.value === 1;
    this.sinVidas = this.vidas.value === 0 || this.muerto;

    const statusInfo = CATTHULHU.FURIA_ESTATUS[this.estatus] ?? CATTHULHU.FURIA_ESTATUS[1];
    this.estatusId = statusInfo.id;
    this.estatusLabel = statusInfo.label;
    this.estatusDesc = statusInfo.desc;
    this.famaLabel = CATTHULHU.FURIA_FAMA[this.fama] ?? CATTHULHU.FURIA_FAMA.estable;
    this.corteLabel = CATTHULHU.FURIA_CORTES[this.corte] ?? CATTHULHU.FURIA_CORTES.seelie;
  }
}
