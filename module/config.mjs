/**
 * Configuración global del sistema Cats of Catthulhu
 * (El Nekonomicón · Unaussprechlichen Katzen · Mundos de Catthulhu)
 */
export const CATTHULHU = {
  SYSTEM_ID: "cats-of-catthulhu",

  ICONS: {
    gato: "systems/cats-of-catthulhu/assets/icons/gato.svg",
    perro: "systems/cats-of-catthulhu/assets/icons/perro.svg",
    furia: "systems/cats-of-catthulhu/assets/icons/furia.svg",
    criatura: "systems/cats-of-catthulhu/assets/icons/criatura.svg",
    arquetipo: "systems/cats-of-catthulhu/assets/icons/arquetipo.svg",
    trasfondo: "systems/cats-of-catthulhu/assets/icons/trasfondo.svg",
    experiencia: "systems/cats-of-catthulhu/assets/icons/experiencia.svg",
    glamour: "systems/cats-of-catthulhu/assets/icons/glamour.svg",
    glamourInvocacion: "systems/cats-of-catthulhu/assets/icons/glamour-invocacion.svg",
    glamourRitual: "systems/cats-of-catthulhu/assets/icons/glamour-ritual.svg",
    glamourTomo: "systems/cats-of-catthulhu/assets/icons/glamour-tomo.svg",
    dieHappy: "systems/cats-of-catthulhu/assets/dice/cat-happy.svg",
    dieSad: "systems/cats-of-catthulhu/assets/dice/cat-sad.svg",
    dieOne: "systems/cats-of-catthulhu/assets/dice/cat-one.svg",
    dieSix: "systems/cats-of-catthulhu/assets/dice/cat-six.svg",
    dieAuto: "systems/cats-of-catthulhu/assets/dice/cat-auto.svg",
    wound: "systems/cats-of-catthulhu/assets/icons/wound-cat.svg",
    woundEmpty: "systems/cats-of-catthulhu/assets/icons/wound-cat-empty.svg",
    chuche: "systems/cats-of-catthulhu/assets/icons/chuche-gold.svg",
    fish: "systems/cats-of-catthulhu/assets/icons/fish-gold.svg",
    bone: "systems/cats-of-catthulhu/assets/icons/bone-gold.svg",
    paw: "systems/cats-of-catthulhu/assets/icons/paw-gold.svg",
    crown: "systems/cats-of-catthulhu/assets/icons/crown-gold.svg",
    fortress: "systems/cats-of-catthulhu/assets/icons/fortress.svg",
    adventure: "systems/cats-of-catthulhu/assets/icons/adventure.svg",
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

  AMBIENTACIONES: {
    nekonomicon: "CATTHULHU.Setting.Nekonomicon",
    perros: "CATTHULHU.Setting.Perros",
    furia: "CATTHULHU.Setting.Furia",
    lamparas: "CATTHULHU.Setting.Lamparas",
    gatosGrandes: "CATTHULHU.Setting.GatosGrandes",
    catsby: "CATTHULHU.Setting.Catsby",
    codigo: "CATTHULHU.Setting.Codigo",
    personalizado: "CATTHULHU.Setting.Personalizado",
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

  ESTILOS_VIDA_TRASFONDO: {
    cualquiera: "CATTHULHU.Any",
    salvaje: "CATTHULHU.Lifestyle.Salvaje",
    casero: "CATTHULHU.Lifestyle.Casero",
    concurso: "CATTHULHU.Lifestyle.Concurso",
    duenoSinBlanca: "CATTHULHU.Catsby.OwnerBroke",
    duenoRespetado: "CATTHULHU.Catsby.OwnerRespected",
    duenoDestacado: "CATTHULHU.Catsby.OwnerProminent",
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

  /* ---- Libro II: El Libro de los Perros ---- */
  PERRO_ESTILOS_VIDA: {
    casero: {
      label: "CATTHULHU.Dog.Lifestyle.Casero",
      hint: "CATTHULHU.Dog.Lifestyle.CaseroHint",
    },
    concurso: {
      label: "CATTHULHU.Dog.Lifestyle.Concurso",
      hint: "CATTHULHU.Dog.Lifestyle.ConcursoHint",
    },
    salvaje: {
      label: "CATTHULHU.Dog.Lifestyle.Salvaje",
      hint: "CATTHULHU.Dog.Lifestyle.SalvajeHint",
    },
  },

  PERRO_TIPOS_RAZA: {
    chucho: {
      label: "CATTHULHU.Dog.BreedType.Chucho",
      hint: "CATTHULHU.Dog.BreedType.ChuchoHint",
    },
    puraRaza: {
      label: "CATTHULHU.Dog.BreedType.PuraRaza",
      hint: "CATTHULHU.Dog.BreedType.PuraRazaHint",
    },
  },

  PERRO_PELAJE: {
    muyCorto: {
      label: "CATTHULHU.Dog.Fur.MuyCorto",
      hint: "CATTHULHU.Dog.Fur.MuyCortoHint",
    },
    aspero: {
      label: "CATTHULHU.Dog.Fur.Aspero",
      hint: "CATTHULHU.Dog.Fur.AsperoHint",
    },
    melenaTupida: {
      label: "CATTHULHU.Dog.Fur.MelenaTupida",
      hint: "CATTHULHU.Dog.Fur.MelenaTupidaHint",
    },
  },

  PERRO_GORRONEAR: {
    supervivencia: "CATTHULHU.Dog.Scrounging.Supervivencia",
    diversion: "CATTHULHU.Dog.Scrounging.Diversion",
    capricho: "CATTHULHU.Dog.Scrounging.Capricho",
    glotonia: "CATTHULHU.Dog.Scrounging.Glotonia",
    dignidad: "CATTHULHU.Dog.Scrounging.Dignidad",
  },

  /* ---- Libro III: Los Gatos de Furia ---- */
  FURIA_CORTES: {
    seelie: "CATTHULHU.Furia.Court.Seelie",
    unseelie: "CATTHULHU.Furia.Court.Unseelie",
    independiente: "CATTHULHU.Furia.Court.Independiente",
  },

  FURIA_ESTATUS: [
    { level: 0, id: "nulo", label: "CATTHULHU.Furia.Status.Nulo", desc: "CATTHULHU.Furia.Status.NuloDesc" },
    { level: 1, id: "trivial", label: "CATTHULHU.Furia.Status.Trivial", desc: "CATTHULHU.Furia.Status.TrivialDesc" },
    { level: 2, id: "aceptable", label: "CATTHULHU.Furia.Status.Aceptable", desc: "CATTHULHU.Furia.Status.AceptableDesc" },
    { level: 3, id: "notable", label: "CATTHULHU.Furia.Status.Notable", desc: "CATTHULHU.Furia.Status.NotableDesc" },
    { level: 4, id: "grande", label: "CATTHULHU.Furia.Status.Grande", desc: "CATTHULHU.Furia.Status.GrandeDesc" },
    { level: 5, id: "alto", label: "CATTHULHU.Furia.Status.Alto", desc: "CATTHULHU.Furia.Status.AltoDesc" },
    { level: 6, id: "supremo", label: "CATTHULHU.Furia.Status.Supremo", desc: "CATTHULHU.Furia.Status.SupremoDesc" },
  ],

  FURIA_FAMA: {
    enAlza: "CATTHULHU.Furia.Fame.EnAlza",
    estable: "CATTHULHU.Furia.Fame.Estable",
    enDeclive: "CATTHULHU.Furia.Fame.EnDeclive",
    nuevo: "CATTHULHU.Furia.Fame.Nuevo",
  },

  FURIA_RIQUEZA: {
    riqueza: "CATTHULHU.Furia.Wealth.Riqueza",
    normal: "CATTHULHU.Furia.Wealth.Normal",
    pobreza: "CATTHULHU.Furia.Wealth.Pobreza",
  },

  FURIA_ALAS: {
    ninguna: "CATTHULHU.Furia.Wings.Ninguna",
    emplumadas: "CATTHULHU.Furia.Wings.Emplumadas",
    mariposa: "CATTHULHU.Furia.Wings.Mariposa",
    libelula: "CATTHULHU.Furia.Wings.Libelula",
    murcielago: "CATTHULHU.Furia.Wings.Murcielago",
  },

  FURIA_BATALLA: {
    ninguna: "CATTHULHU.Furia.BattleExp.Ninguna",
    inferior: "CATTHULHU.Furia.BattleExp.Inferior",
    igual: "CATTHULHU.Furia.BattleExp.Igual",
    superior: "CATTHULHU.Furia.BattleExp.Superior",
  },

  FURIA_MECENAS: [
    "Arlequín",
    "Dottor",
    "Flavín y Flamín",
    "Kapitán",
    "Kolumbín",
    "Komeek",
    "Pagli",
    "Pantalón",
    "Pulki",
    "Zann",
  ],

  GLAMOUR_TIPOS: {
    invocacion: "CATTHULHU.Glamour.Type.Invocacion",
    ritual: "CATTHULHU.Glamour.Type.Ritual",
    tomo: "CATTHULHU.Glamour.Type.Tomo",
    reliquia: "CATTHULHU.Glamour.Type.Reliquia",
  },

  GLAMOUR_DIFICULTADES: {
    ninguna: "CATTHULHU.Glamour.Diff.Ninguna",
    normal: "CATTHULHU.Difficulty.Normal",
    dificil: "CATTHULHU.Difficulty.Dificil",
    extremo: "CATTHULHU.Difficulty.Extremo",
    enfrentada: "CATTHULHU.Glamour.Diff.Enfrentada",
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
    /* Perros */
    perroGuardian: "CATTHULHU.ArchetypeKey.PerroGuardian",
    achucho: "CATTHULHU.ArchetypeKey.Achucho",
    mejorAmigo: "CATTHULHU.ArchetypeKey.MejorAmigo",
    corazonSalvaje: "CATTHULHU.ArchetypeKey.CorazonSalvaje",
    perrigri: "CATTHULHU.ArchetypeKey.Perrigri",
    /* Furia */
    acrobata: "CATTHULHU.ArchetypeKey.Acrobata",
    changeling: "CATTHULHU.ArchetypeKey.Changeling",
    cortesano: "CATTHULHU.ArchetypeKey.Cortesano",
    caballero: "CATTHULHU.ArchetypeKey.Caballero",
    hechicero: "CATTHULHU.ArchetypeKey.Hechicero",
    /* Lámparas de gas y cajas de engranajes */
    golfo: "CATTHULHU.ArchetypeKey.Golfo",
    artificiero: "CATTHULHU.ArchetypeKey.Artificiero",
    ratonero: "CATTHULHU.ArchetypeKey.Ratonero",
    diletante: "CATTHULHU.ArchetypeKey.Diletante",
    suertudo: "CATTHULHU.ArchetypeKey.Suertudo",
    maton: "CATTHULHU.ArchetypeKey.Maton",
    enterado: "CATTHULHU.ArchetypeKey.Enterado",
    cerebrito: "CATTHULHU.ArchetypeKey.Cerebrito",
    /* Gatos Grandes */
    gatoGrande: "CATTHULHU.ArchetypeKey.GatoGrande",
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

  /* Libro II pág. 44: Las 5 Reglas de Zarpa del Director de Gatos */
  REGLAS_DE_ZARPA: [
    { id: "planoCongelado", title: "CATTHULHU.ClawRules.PlanoCongeladoTitle", desc: "CATTHULHU.ClawRules.PlanoCongeladoDesc" },
    { id: "ningunaMascota", title: "CATTHULHU.ClawRules.NingunaMascotaTitle", desc: "CATTHULHU.ClawRules.NingunaMascotaDesc" },
    { id: "ningunaEscena", title: "CATTHULHU.ClawRules.NingunaEscenaTitle", desc: "CATTHULHU.ClawRules.NingunaEscenaDesc" },
    { id: "ningunMonologo", title: "CATTHULHU.ClawRules.NingunMonologoTitle", desc: "CATTHULHU.ClawRules.NingunMonologoDesc" },
    { id: "suspense", title: "CATTHULHU.ClawRules.SuspenseTitle", desc: "CATTHULHU.ClawRules.SuspenseDesc" },
  ],

  /* Libro II pág. 43: Tabla completa de Resultados de Gateríos por tamaño relativo */
  TABLA_GATERIOS_TAMANO: [
    {
      sizeKey: "CATTHULHU.ScuffleMatrix.Smaller",
      catVsTarget: "CATTHULHU.ScuffleMatrix.CatVsSmaller",
      targetVsCat: "CATTHULHU.ScuffleMatrix.SmallerVsCat",
    },
    {
      sizeKey: "CATTHULHU.ScuffleMatrix.Equal",
      catVsTarget: "CATTHULHU.ScuffleMatrix.CatVsEqual",
      targetVsCat: "CATTHULHU.ScuffleMatrix.EqualVsCat",
    },
    {
      sizeKey: "CATTHULHU.ScuffleMatrix.Larger",
      catVsTarget: "CATTHULHU.ScuffleMatrix.CatVsLarger",
      targetVsCat: "CATTHULHU.ScuffleMatrix.LargerVsCat",
    },
    {
      sizeKey: "CATTHULHU.ScuffleMatrix.Monstrous",
      catVsTarget: "CATTHULHU.ScuffleMatrix.CatVsMonstrous",
      targetVsCat: "CATTHULHU.ScuffleMatrix.MonstrousVsCat",
    },
  ],
};
