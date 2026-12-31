export enum Status {
  Draft = 'DRAFT',
  Approved = 'APPROVED',
  Cancelled = 'CANCELLED',
}

export const StatusLabels: Record<Status, string> = {
  [Status.Draft]: 'Draft',
  [Status.Approved]: 'Approved',
  [Status.Cancelled]: 'Cancelled',
};

export const STATUS_OPTIONS = Object.values(Status).map((value) => ({
  value,
  label: StatusLabels[value],
}));

export const VAT_RATES = [0, 1, 10, 20];

export interface InvoiceLine {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  discountRate: number;
  vatRate: number;
}

export interface Invoice {
  id: number;
  invoiceNo: string;
  customerId: number;
  customerName: string;
  date: string;
  dueDate: string;
  status: Status;
  lineItems: InvoiceLine[];
  vatIncluded: boolean;
}

export type InvoiceForm = Omit<Invoice, 'id'>;

export interface Product {
  id: number;
  name: string;
  price: number;
}

export interface Customer {
  id: number;
  name: string;
}