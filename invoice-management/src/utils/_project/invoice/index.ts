import type { InvoiceLine } from '../../../types/invoice.types';

export interface InvoiceTotals {
  subtotal: number;
  vatTotal: number;
  grandTotal: number;
}

export const lineTotal = (line: InvoiceLine): number =>
  line.quantity * line.unitPrice;

export const lineVat = (line: InvoiceLine): number =>
  (lineTotal(line) * line.vatRate) / 100;

export function calcTotals(lines: InvoiceLine[]): InvoiceTotals {
  const subtotal = lines.reduce((sum, l) => sum + lineTotal(l), 0);
  const vatTotal = lines.reduce((sum, l) => sum + lineVat(l), 0);
  return { subtotal, vatTotal, grandTotal: subtotal + vatTotal };
}

export const formatMoney = (value: number): string =>
  value.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });