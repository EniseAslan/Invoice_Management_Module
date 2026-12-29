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

export const lineVat = (line: InvoiceLine): number =>
  (lineTotal(line) * line.vatRate) / 100;

export function calcTotals(lines: InvoiceLine[]): InvoiceTotals {
  const subtotal = lines.reduce((sum, l) => sum + rawTotal(l), 0);
  const discountTotal = lines.reduce((sum, l) => sum + lineDiscount(l), 0);
  const vatTotal = lines.reduce((sum, l) => sum + lineVat(l), 0);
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