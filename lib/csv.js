// Builds a CSV file that opens correctly in Excel, Nepali text included.
// Cells that could run as a formula in a spreadsheet are made plain text.
function cell(value) {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function toCsv(columns, rows) {
  const lines = [columns, ...rows.map((row) => columns.map((c) => row[c]))];
  return "\uFEFF" + lines.map((line) => line.map(cell).join(",")).join("\r\n");
}
