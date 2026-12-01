# Cats of Catthulhu — Sistema para Foundry VTT v14

Sistema nativo para **Foundry VTT v14** de la trilogía completa de *Cats of Catthulhu* (Joel Sparks / The Hills Press):
- **Libro I — El Nekonomicón**
- **Libro II — Unaussprechlichen Katzen** (*Guía del Director de Gatos* y *El Libro de los Perros*)
- **Libro III — Mundos de Catthulhu** (*Los Gatos de Furia* y los *7 Mundos de Catthulhu*)

## Instalación en Foundry VTT

En Foundry VTT → **Sistemas de Juego** → **Instalar Sistema**, pega la siguiente **URL del manifiesto**:

```text
https://github.com/razorin/cats-of-catthulhu/releases/latest/download/system.json
```

## Características principales

- **Arquitectura nativa v14**: `TypeDataModel`, `ActorSheetV2`, `ItemSheetV2`, `ApplicationV2`, `DialogV2`, `RollTable` y compendios LevelDB con carpetas nativas.
- **4 Tipos de Actor con fichas dedicadas en tema oscuro abisal**:
  - **Personaje Gato (`gato`)**: Chuches, Heridas (Sano / Herido / Incapacitado / Moribundo), 7 Vidas (ojos felinos luminosos), Arquetipo, Historia Gatuna con buscador automático por ambientación y Experiencias.
  - **Personaje Perro (`perro`)** (*Libro II — El Libro de los Perros*): 1 sola vida, Premios/Chuches (huesos dorados), Gorronear, Chucho / Pura raza, Pelaje canino, Rol en la manada, Habla humana y 5 Arquetipos caninos.
  - **Gato de Furia (`furia`)** (*Libro III — Los Gatos de Furia*): Escala de Estatus (0–6), Fama (*En alza / Estable / En declive / Nuevo*), Valencias interactivas `{+}`/`{-}`, Corte Seelie/Unseelie, Riqueza/Pobreza, Mecenas de la *Commedia dell'Arte*, Porfolio, Carrera Militar, Alas y grimorio de **Glamour** lanzable.
  - **Criaturas y No-Gatos (`criatura`)**: Lógica invertida (1–2 éxito enemigo / 3–6 bueno para los gatos), Presa (1dG), Belicoso, Inmune a Aturdir y *Simples Bípedos*.
- **4 Tipos de Ítem arrastrables**: `arquetipo` (con selector de ambientación), `trasfondo`, `experiencia` y `glamour` (Invocaciones, Rituales, Tomos de un solo uso y Reliquias).
- **Motor de Dados de Gato (`dG` / `2dg` / `3dg`) + Integración 3D con Dice So Nice!**:
  - Desafíos (**Fácil, Normal, Difícil, Extremo**), **GATET**, **Gloria (3dG)**, **Encuentro con la muerte**, **Destello de gloria**, **Maldición de Culto / Tirar del mantel (dado `1` forzado irrefutable)**, **Gateríos** (con Muerte súbita y chips de efecto) y repetición con Chuche desde el chat.
  - Caras 3D personalizadas para **Dice So Nice!** con `1` y `6` destacados y mapas de relieve.
- **Asistente del Director de Gatos ampliado**:
  - Tiradas de Suerte, Simples Bípedos, Ponerle el cascabel al gato, **Generador de Fortalezas de La Edda de Hierro**, gestión de Colonia/Manada/Corte, **Tabla de Gateríos por Tamaño Relativo** (*Libro II*) y **Las 5 Reglas de Zarpa** (*Libro II*).
- **9 Compendios completos (con carpetas nativas por libro y ambientación)**:
  1. `Arquetipos y Especies` (**33** arquetipos: 5 Nekonomicón, 5 Perros, 5 Furia, 8 Lámparas de Gas, 10 Gatos Grandes)
  2. `Historias Gatunas y Trasfondos` (**76** trasfondos: 30 Nekonomicón, 15 El Gran Catsby, 31 El Código Catthulhu)
  3. `Experiencias de Ejemplo` (**12** experiencias)
  4. `Glamour de Furia` (**24** conjuros: 8 Invocaciones, 8 Rituales, 8 Tomos Rituales)
  5. `Biblioteca de Catthulhu` (**6** Diarios completos con 25 páginas: Nekonomicón, Guía del DG, 14 Dioses/Cultos, Libro de los Perros, Guía de Furia y los 7 Mundos)
  6. `Bestiario, Bípedos y Amenazas` (**38** criaturas en 5 carpetas: Base, Enemigos Monstruosos, Bípedos, Bestiario Canino y Mundos)
  7. `Gatoaventuras y Semillas (Solo DG)` (**11** Diarios exclusivos para el DG con las 10 aventuras completas y semillas de los Libros II y III)
  8. `Tablas de Generación` (**2** RollTables: Generador de Fortalezas de *La Edda de Hierro* y Mecenas de *Furia*)
  9. `Macros de Mesa y Director de Gatos` (**8** macros)

## Scripts locales

```bash
node tools/build-packs.mjs
node --test tests/catthulhu.test.mjs
node tools/package-release.mjs
```
