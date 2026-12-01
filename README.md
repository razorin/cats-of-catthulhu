# Cats of Catthulhu — Sistema para Foundry VTT v14

Sistema nativo para **Foundry VTT v14** basado en *Cats of Catthulhu — Libro I: El Nekonomicón* (Joel Sparks / The Hills Press).

## Instalación en Foundry VTT

En Foundry VTT → **Sistemas de Juego** → **Instalar Sistema**, pega la siguiente **URL del manifiesto**:

```text
https://github.com/razorin/cats-of-catthulhu/releases/latest/download/system.json
```

## Características principales

- **Arquitectura nativa v14**: `TypeDataModel`, `ActorSheetV2`, `ItemSheetV2`, `ApplicationV2`, `DialogV2` y compendios LevelDB.
- **Personajes Gato (`gato`)**:
  - Estética híbrida **abisal lovecraftiana** (inspirada en las portadas oficiales) con **tarjeta de índice felina** (*"No se admiten números · ¡Que no se te olvide ser genial!"*).
  - Recursos icónicos extraídos vectorialmente del manual: **Chuches** (pez dorado, máx. 3 + *La cura por caricias*), **Heridas** (gatito vendado: Sano / Herido / Incapacitado / Moribundo + recuperación por Vida o Chuche) y **Siete Vidas** (medallones de ojo de gato).
  - Ítems arrastrables y personalizables: **Arquetipos**, **Historias Gatunas (Trasfondos)** con marcador de 1 uso por sesión y **Experiencias**.
  - Reglas de Pata integradas en ficha: **Marcado** (*Tres cosas apestosas*) y **Transporte** (*La gegla de uma cosha*).
- **Criaturas y No-Gatos (`criatura`)**:
  - Soporte nativo para la **lógica invertida** de los Dados de Gato (1–2 éxito enemigo / 3–6 bueno para los gatos), rasgo **Presa** (1dG), **Belicoso** (1 éxito automático), **Inmune a Aturdir** y botón de *Simples Bípedos*.
- **Motor de Dados de Gato (`dG` / `2dg` / `3dg`)**:
  - Desafíos (**Fácil, Normal, Difícil, Extremo**), **GATET**, **Gloria (3dG)**, **Encuentro con la muerte**, **Destello de gloria**, **Gateríos** (incluyendo **Muerte súbita** y chips clicables de *Esquivar, Aturdir, Empujar, Agarrar y Herir*), y repetición de dados fallidos con **Chuche** directamente desde el chat.
  - Reglas opcionales configurables en Ajustes del Mundo: **Regla de los Dobles** (*Gatillazo*, *Éxito bochornoso*, *Medianoche*), **Regla del Silencio (MFDMTYCLC)**, *La cura por caricias*, *Marcado*, *La gegla de uma cosha* y visibilidad de números en los dados.
- **Asistente del Director de Gatos**:
  - Accesible desde los Controles de Escena (icono de gato) o macro: *Fallo técnico secreto*, *Suerte menor (1dG)*, *Suerte aciaga*, *Simples Bípedos*, *Percepción*, *Ponerle el cascabel al gato* y gestión de sesión/Chuches de la colonia.
- **6 Compendios completos**:
  1. `Arquetipos Felinos` (5 arquetipos oficiales completos)
  2. `Historias Gatunas` (las 30 historias gatunas oficiales)
  3. `Experiencias de Ejemplo` (7 experiencias listas para arrastrar)
  4. `El Nekonomicón (Reglas y Referencias)` (Diario completo de 6 páginas)
  5. `Criaturas y No-Gatos (Libro I)` (8 PNJs/criaturas listos para Gateríos)
  6. `Macros de Mesa y Director de Gatos` (6 macros de acceso rápido)

## Scripts locales

```bash
node tools/build-packs.mjs
node --test tests/catthulhu.test.mjs
```
