/**
 * Configuración global del sistema Cats of Catthulhu (El Nekonomicón)
 */
export const CATTHULHU = {
  SYSTEM_ID: "cats-of-catthulhu",

  ICONS: {
    gato: "systems/cats-of-catthulhu/assets/icons/gato.svg",
    criatura: "systems/cats-of-catthulhu/assets/icons/criatura.svg",
    arquetipo: "systems/cats-of-catthulhu/assets/icons/arquetipo.svg",
    trasfondo: "systems/cats-of-catthulhu/assets/icons/trasfondo.svg",
    experiencia: "systems/cats-of-catthulhu/assets/icons/experiencia.svg",
    dieHappy: "systems/cats-of-catthulhu/assets/dice/cat-happy.svg",
    dieSad: "systems/cats-of-catthulhu/assets/dice/cat-sad.svg",
    dieOne: "systems/cats-of-catthulhu/assets/dice/cat-one.svg",
    dieSix: "systems/cats-of-catthulhu/assets/dice/cat-six.svg",
    dieAuto: "systems/cats-of-catthulhu/assets/dice/cat-auto.svg",
    wound: "systems/cats-of-catthulhu/assets/icons/wound-cat.svg",
    woundEmpty: "systems/cats-of-catthulhu/assets/icons/wound-cat-empty.svg",
    chuche: "systems/cats-of-catthulhu/assets/icons/chuche-gold.svg",
    fish: "systems/cats-of-catthulhu/assets/icons/fish-gold.svg",
    paw: "systems/cats-of-catthulhu/assets/icons/paw-gold.svg",
    lifeActive: "systems/cats-of-catthulhu/assets/icons/life-active.svg",
    lifeSpent: "systems/cats-of-catthulhu/assets/icons/life-spent.svg",
    bell: "systems/cats-of-catthulhu/assets/icons/bell.svg",
    scent: "systems/cats-of-catthulhu/assets/icons/scent.svg",
    mouth: "systems/cats-of-catthulhu/assets/icons/mouth.svg",
  },

  DICE_3D: {
    faces: [
      "systems/cats-of-catthulhu/assets/dice/dsn-face-1.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-face-2.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-face-3.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-face-4.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-face-5.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-face-6.png",
    ],
    bumps: [
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-1.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-2.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-3.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-4.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-5.png",
      "systems/cats-of-catthulhu/assets/dice/dsn-bump-6.png",
    ],
  },

  DIFICULTADES: {
    facil: {
      id: "facil",
      label: "CATTHULHU.Difficulty.Facil",
      hint: "CATTHULHU.Difficulty.FacilHint",
      required: 1,
    },
    normal: {
      id: "normal",
      label: "CATTHULHU.Difficulty.Normal",
      hint: "CATTHULHU.Difficulty.NormalHint",
      required: 2,
      partialAt: 1,
    },
    dificil: {
      id: "dificil",
      label: "CATTHULHU.Difficulty.Dificil",
      hint: "CATTHULHU.Difficulty.DificilHint",
      required: 2,
    },
    extremo: {
      id: "extremo",
      label: "CATTHULHU.Difficulty.Extremo",
      hint: "CATTHULHU.Difficulty.ExtremoHint",
      required: 2,
      extreme: true,
    },
  },

  ESTILOS_VIDA: {
    salvaje: {
      label: "CATTHULHU.Lifestyle.Salvaje",
      hint: "CATTHULHU.Lifestyle.SalvajeHint",
    },
    casero: {
      label: "CATTHULHU.Lifestyle.Casero",
      hint: "CATTHULHU.Lifestyle.CaseroHint",
    },
    concurso: {
      label: "CATTHULHU.Lifestyle.Concurso",
      hint: "CATTHULHU.Lifestyle.ConcursoHint",
    },
  },

  TIPOS_RAZA: {
    mestizo: {
      label: "CATTHULHU.BreedType.Mestizo",
      hint: "CATTHULHU.BreedType.MestizoHint",
    },
    puraRaza: {
      label: "CATTHULHU.BreedType.PuraRaza",
      hint: "CATTHULHU.BreedType.PuraRazaHint",
    },
  },

  LONGITUD_PELO: {
    corto: {
      label: "CATTHULHU.FurLength.Corto",
      hint: "CATTHULHU.FurLength.CortoHint",
    },
    largo: {
      label: "CATTHULHU.FurLength.Largo",
      hint: "CATTHULHU.FurLength.LargoHint",
    },
    sinPelo: {
      label: "CATTHULHU.FurLength.SinPelo",
      hint: "CATTHULHU.FurLength.SinPeloHint",
    },
  },

  CAZA: {
    supervivencia: "CATTHULHU.Hunting.Supervivencia",
    diversion: "CATTHULHU.Hunting.Diversion",
    ratonero: "CATTHULHU.Hunting.Ratonero",
    juguetes: "CATTHULHU.Hunting.Juguetes",
    flojera: "CATTHULHU.Hunting.Flojera",
  },

  ESTADOS_HERIDA: [
    {
      level: 0,
      id: "sano",
      label: "CATTHULHU.WoundState.Sano",
      desc: "CATTHULHU.WoundState.SanoDesc",
    },
    {
      level: 1,
      id: "herido",
      label: "CATTHULHU.WoundState.Herido",
      desc: "CATTHULHU.WoundState.HeridoDesc",
    },
    {
      level: 2,
      id: "incapacitado",
      label: "CATTHULHU.WoundState.Incapacitado",
      desc: "CATTHULHU.WoundState.IncapacitadoDesc",
    },
    {
      level: 3,
      id: "moribundo",
      label: "CATTHULHU.WoundState.Moribundo",
      desc: "CATTHULHU.WoundState.MoribundoDesc",
    },
  ],

  EFECTOS_GATERIO: {
    esquivar: {
      id: "esquivar",
      label: "CATTHULHU.ScuffleEffect.Esquivar",
      short: "CATTHULHU.ScuffleEffect.EsquivarShort",
      icon: "fas fa-wind",
    },
    aturdir: {
      id: "aturdir",
      label: "CATTHULHU.ScuffleEffect.Aturdir",
      short: "CATTHULHU.ScuffleEffect.AturdirShort",
      icon: "fas fa-bolt",
    },
    empujar: {
      id: "empujar",
      label: "CATTHULHU.ScuffleEffect.Empujar",
      short: "CATTHULHU.ScuffleEffect.EmpujarShort",
      icon: "fas fa-arrows-alt-h",
    },
    agarrar: {
      id: "agarrar",
      label: "CATTHULHU.ScuffleEffect.Agarrar",
      short: "CATTHULHU.ScuffleEffect.AgarrarShort",
      icon: "fas fa-hand-rock",
    },
    herir: {
      id: "herir",
      label: "CATTHULHU.ScuffleEffect.Herir",
      short: "CATTHULHU.ScuffleEffect.HerirShort",
      icon: "fas fa-claw-marks",
    },
  },

  TAMANOS_CRIATURA: {
    presa: {
      label: "CATTHULHU.CreatureSize.Presa",
      hint: "CATTHULHU.CreatureSize.PresaHint",
    },
    gato: {
      label: "CATTHULHU.CreatureSize.Gato",
      hint: "CATTHULHU.CreatureSize.GatoHint",
    },
    grande: {
      label: "CATTHULHU.CreatureSize.Grande",
      hint: "CATTHULHU.CreatureSize.GrandeHint",
    },
    monstruoso: {
      label: "CATTHULHU.CreatureSize.Monstruoso",
      hint: "CATTHULHU.CreatureSize.MonstruosoHint",
    },
  },

  NATURALEZA_CRIATURA: {
    noGato: "CATTHULHU.CreatureNature.NoGato",
    gatoRival: "CATTHULHU.CreatureNature.GatoRival",
  },

  ARQUETIPOS_CLAVE: {
    bipedologo: "CATTHULHU.ArchetypeKey.Bipedologo",
    gatillo: "CATTHULHU.ArchetypeKey.Gatillo",
    gatobata: "CATTHULHU.ArchetypeKey.Gatobata",
    mimiado: "CATTHULHU.ArchetypeKey.Mimiado",
    profetaTigre: "CATTHULHU.ArchetypeKey.ProfetaTigre",
    personalizado: "CATTHULHU.ArchetypeKey.Personalizado",
  },

  REGLAS_DE_PATA: [
    { id: "dosDados", title: "CATTHULHU.PawRules.DosDadosTitle", desc: "CATTHULHU.PawRules.DosDadosDesc" },
    { id: "sinChuches", title: "CATTHULHU.PawRules.SinChuchesTitle", desc: "CATTHULHU.PawRules.SinChuchesDesc" },
    { id: "dobles", title: "CATTHULHU.PawRules.DoblesTitle", desc: "CATTHULHU.PawRules.DoblesDesc" },
    { id: "silencio", title: "CATTHULHU.PawRules.SilencioTitle", desc: "CATTHULHU.PawRules.SilencioDesc" },
    { id: "tresApestosas", title: "CATTHULHU.PawRules.TresApestosasTitle", desc: "CATTHULHU.PawRules.TresApestosasDesc" },
    { id: "colonia", title: "CATTHULHU.PawRules.ColoniaTitle", desc: "CATTHULHU.PawRules.ColoniaDesc" },
    { id: "miauPurr", title: "CATTHULHU.PawRules.MiauPurrTitle", desc: "CATTHULHU.PawRules.MiauPurrDesc" },
    { id: "umaCosha", title: "CATTHULHU.PawRules.UmaCoshaTitle", desc: "CATTHULHU.PawRules.UmaCoshaDesc" },
    { id: "siguienteCosa", title: "CATTHULHU.PawRules.SiguienteCosaTitle", desc: "CATTHULHU.PawRules.SiguienteCosaDesc" },
  ],
};
