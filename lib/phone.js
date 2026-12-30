// Phone numbers as guests really type them: with spaces, dots or brackets, in
// Nepali digits, and with or without the country code.

export const latinDigits = (text) => text.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));

export function cleanPhone(value) {
  const phone = latinDigits(value).replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (/^977\d{8,10}$/.test(phone)) return `+${phone}`; // the "+" was left out
  if (/^09\d{9}$/.test(phone)) return phone.slice(1); // 098… is dialled as 98…
  return phone;
}
