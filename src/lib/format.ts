/** "SAN MIGUEL (POB.)" becomes "San Miguel (Pob.)". */
export const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s(./-])\p{L}/gu, (m) => m.toUpperCase());

/** Always with centavos, for totals that include VAT. */
export const pesoExact = (n = 0) =>
  `₱${n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
