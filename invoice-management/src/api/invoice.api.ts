import type {
  Customer,
  Invoice,
  InvoiceForm,
  Product,
} from '../types/invoice.types';

const BASE_URL = 'http://localhost:3005';

const jsonHeaders = { 'Content-Type': 'application/json' };

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, options);
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const getInvoices = () => request<Invoice[]>('/invoices');

export const getInvoice = (id: number) => request<Invoice>(`/invoices/${id}`);

export const createInvoice = (data: InvoiceForm) =>
  request<Invoice>('/invoices', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(data),
  });

export const updateInvoice = (id: number, data: InvoiceForm) =>
  request<Invoice>(`/invoices/${id}`, {
    method: 'PUT',
    headers: jsonHeaders,
    body: JSON.stringify(data),
  });

export const deleteInvoice = (id: number) =>
  request<void>(`/invoices/${id}`, { method: 'DELETE' });

export const getProducts = () => request<Product[]>('/products');

export const getCustomers = () => request<Customer[]>('/customers');