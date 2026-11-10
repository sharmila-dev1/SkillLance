export const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const containsPattern = (text) => new RegExp(escapeRegex(text), "i");

export const anyOfIgnoreCase = (values) => ({
  $in: values.map((value) => new RegExp(`^${escapeRegex(value)}$`, "i")),
});

export const parseCommaList = (value, maxItems = 10) =>
  [
    ...new Set(
      value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ].slice(0, maxItems);
