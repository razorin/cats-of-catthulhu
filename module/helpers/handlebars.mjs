/**
 * Helpers de Handlebars para las plantillas de Cats of Catthulhu.
 */
export function buildSlots(filledCount, maxCount) {
  const slots = [];
  for (let i = 1; i <= maxCount; i++) {
    slots.push({
      index: i,
      filled: i <= filledCount,
    });
  }
  return slots;
}

export function registerHandlebarsHelpers() {
  Handlebars.registerHelper("eq", (a, b) => a === b);
  Handlebars.registerHelper("neq", (a, b) => a !== b);
  Handlebars.registerHelper("gt", (a, b) => Number(a) > Number(b));
  Handlebars.registerHelper("gte", (a, b) => Number(a) >= Number(b));
  Handlebars.registerHelper("lt", (a, b) => Number(a) < Number(b));
  Handlebars.registerHelper("and", (a, b) => Boolean(a && b));
  Handlebars.registerHelper("or", (a, b) => Boolean(a || b));
  Handlebars.registerHelper("not", (a) => !a);

  Handlebars.registerHelper("splitLines", (text) => {
    if (!text) return [];
    return String(text)
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-•*]\s*/, "").trim())
      .filter(Boolean);
  });
}
