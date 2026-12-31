import type { InvoiceLine } from '../../../types/invoice.types';

export interface InvoiceTotals {
  subtotal: number;
  discountTotal: number;
  vatTotal: number;
  grandTotal: number;
}

const rawTotal = (line: InvoiceLine): number => line.quantity * line.unitPrice;

export const lineDiscount = (line: InvoiceLine): number =>
  (rawTotal(line) * (line.discountRate ?? 0)) / 100;

export const lineTotal = (line: InvoiceLine): number =>
  rawTotal(line) - lineDiscount(line);

// KDV dahilse tutarı KDV'siz (net) hâle çeviren çarpan
const netFactor = (line: InvoiceLine, vatIncluded: boolean): number =>
  vatIncluded ? 1 / (1 + line.vatRate / 100) : 1;

export const lineVat = (line: InvoiceLine, vatIncluded = false): number =>
  (lineTotal(line) * netFactor(line, vatIncluded) * line.vatRate) / 100;

export function calcTotals(
  lines: InvoiceLine[],
  vatIncluded = false,
): InvoiceTotals {
  const subtotal = lines.reduce(
    (sum, l) => sum + rawTotal(l) * netFactor(l, vatIncluded),
    0,
  );
  const discountTotal = lines.reduce(
    (sum, l) => sum + lineDiscount(l) * netFactor(l, vatIncluded),
    0,
  );
  const vatTotal = lines.reduce((sum, l) => sum + lineVat(l, vatIncluded), 0);
  return {
    subtotal,
    discountTotal,
    vatTotal,
    grandTotal: subtotal - discountTotal + vatTotal,
  };
}

export const formatMoney = (value: number): string =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });