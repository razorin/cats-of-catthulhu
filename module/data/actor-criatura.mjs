import { CATTHULHU } from "../config.mjs";

const { SchemaField, StringField, NumberField, BooleanField, HTMLField } = foundry.data.fields;

/**
 * Modelo de datos para Criaturas, Humanos, Perros, Presas y Gatos rivales (PNJs).
 */
export class CriaturaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      naturaleza: new StringField({
        initial: "noGato",
        choices: Object.keys(CATTHULHU.NATURALEZA_CRIATURA),
      }),
      tamano: new StringField({
        initial: "grande",
        choices: Object.keys(CATTHULHU.TAMANOS_CRIATURA),
      }),
      esPresa: new BooleanField({ initial: false }),
      belicoso: new BooleanField({ initial: false }),
      inmuneAturdir: new BooleanField({ initial: false }),
      resumen: new StringField({ initial: "" }),
      heridas: new SchemaField({
        value: new NumberField({ required: true, integer: true, min: 0, max: 3, initial: 0 }),
        max: new NumberField({ required: true, integer: true, min: 1, max: 3, initial: 3 }),
      }),
      descripcion: new HTMLField({ initial: "" }),
      notas: new HTMLField({ initial: "" }),
    };
  }

  /** @override */
  prepareDerivedData() {
    this.heridas.value = Math.clamp(this.heridas.value, 0, this.heridas.max);
    const woundInfo = CATTHULHU.ESTADOS_HERIDA[this.heridas.value] ?? CATTHULHU.ESTADOS_HERIDA[0];
    this.estadoHerida = woundInfo.id;
    this.estadoHeridaLabel = woundInfo.label;
    this.dadosGaterio = this.esPresa ? 1 : 2;
    this.usaLogicaInvertida = this.naturaleza === "noGato";
  }
}
