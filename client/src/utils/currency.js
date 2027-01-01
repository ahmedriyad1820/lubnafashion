// Central Currency Configuration & Formatter for BDT (Bangladeshi Taka)
export const CURRENCY_CODE = 'BDT';
export const CURRENCY_SYMBOL = 'BDT'; // Displays 'BDT' for official clarity across all product cards & modals

/**
 * Formats numeric amount into BDT currency string
 * @param {number|string} amount
 * @param {boolean} includeCode
 * @returns {string} e.g. "BDT 129.99"
 */
export const formatPrice = (amount, includeCode = true) => {
  const num = Number(amount);
  if (isNaN(num)) return includeCode ? 'BDT 0.00' : '0.00';
  return includeCode ? `BDT ${num.toFixed(2)}` : num.toFixed(2);
};
