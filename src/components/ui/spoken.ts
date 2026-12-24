/** Amounts as they should be read aloud: "₹1.50 L" as "₹1.50 lakh", "− ₹200" as "minus ₹200". */
export const spoken = (text: string) =>
  text
    .replace(/(\d) L\b/g, "$1 lakh")
    .replace(/(\d) Cr\b/g, "$1 crore")
    .replace(/−\s*(?=[₹\d])/g, "minus ")
    .replace(/\/mo\b/g, " a month")
    .replace(/\/yr\b/g, " a year")
    .replace(/(\d)×/g, "$1 times")
    .replace(/ · /g, ", ");
