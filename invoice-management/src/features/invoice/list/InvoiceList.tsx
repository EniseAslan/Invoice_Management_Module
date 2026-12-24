import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteInvoice, getInvoices } from '../../../api/invoice.api';
import ConfirmModal from '../../../components/ConfirmModal';
import { useNotification } from '../../../components/useNotification';
import {
  STATUS_OPTIONS,
  Status,
  StatusLabels,
  type Invoice,
} from '../../../types/invoice.types';
import { calcTotals, formatMoney } from '../../../utils/_project/invoice';
import './InvoiceList.scss';

type StatusFilter = Status | 'ALL';

function InvoiceList() {
  const { notify } = useNotification();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getInvoices();
        setInvoices(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return <p className="invoice-list">Loading…</p>;
  if (error) {
    return (
      <p className="invoice-list invoice-list__error">Error: {error}</p>
    );
  }

  const filtered = invoices.filter(
    (i) => statusFilter === 'ALL' || i.status === statusFilter,
  );

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const { id } = deleteTarget;
    setDeleteTarget(null);

    try {
      await deleteInvoice(id);
      setInvoices((prev) => prev.filter((i) => i.id !== id));
      notify('Record deleted');
    } catch {
      notify('Delete failed. Please try again.', 'error');
    }
  };

  return (
    <div className="invoice-list">
      <header className="invoice-list__header">
        <h1 className="invoice-list__title">Invoices</h1>
        <Link to="/invoices/new" className="invoice-list__new">
          + New Invoice
        </Link>
      </header>

      <div className="invoice-list__toolbar">
        <select
          className="invoice-list__select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          <option value="ALL">All statuses</option>
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="invoice-list__table-wrap">
        <table className="invoice-list__table">
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Status</th>
              <th className="invoice-list__cell--right">Grand Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6}>
                  {invoices.length === 0 ? (
                    <>
                      No invoices yet.{' '}
                      <Link to="/invoices/new" className="invoice-list__link">
                        Create the first one
                      </Link>
                    </>
                  ) : (
                    'No invoices match the filter.'
                  )}
                </td>
              </tr>
            )}
            {filtered.map((invoice) => (
              <tr key={invoice.id}>
                <td>{invoice.invoiceNo}</td>
                <td>{invoice.customerName}</td>
                <td>{invoice.date}</td>
                <td>
                  <span
                    className={`invoice-list__badge invoice-list__badge--${invoice.status.toLowerCase()}`}
                  >
                    {StatusLabels[invoice.status]}
                  </span>
                </td>
                <td className="invoice-list__cell--right">
                  {formatMoney(calcTotals(invoice.lineItems).grandTotal)}
                </td>
                <td>
                  <div className="invoice-list__actions">
                    <Link
                      to={`/invoices/${invoice.id}`}
                      className="invoice-list__link"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="invoice-list__link invoice-list__link--danger"
                      onClick={() => setDeleteTarget(invoice)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {deleteTarget && (
        <ConfirmModal
          title="Delete invoice"
          message={`Are you sure you want to delete invoice ${deleteTarget.invoiceNo}? This cannot be undone.`}
          onConfirm={handleConfirmDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

export default InvoiceList;