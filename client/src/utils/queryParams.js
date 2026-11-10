export function readParams(searchParams, fields) {
  const result = {};

  fields.forEach((field) => {
    const raw = searchParams.get(field.name);
    if (raw === null) return;

    const value = raw.trim();
    if (!value) return;

    if (field.type === "select") {
      if (!field.options.some((option) => option.value === value)) return;
      result[field.name] = value;
    } else if (field.type === "number") {
      if (!/^\d+(\.\d+)?$/.test(value) || Number(value) > field.max) return;
      result[field.name] = value;
    } else {
      result[field.name] = value.slice(0, field.maxLength ?? 100);
    }
  });

  return result;
}

export function readPage(searchParams) {
  const page = Number.parseInt(searchParams.get("page") ?? "", 10);
  return Number.isInteger(page) && page >= 1 && page <= 10000 ? page : 1;
}
