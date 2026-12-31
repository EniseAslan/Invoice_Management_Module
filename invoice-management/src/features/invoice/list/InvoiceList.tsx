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
import styles from './InvoiceList.module.scss';

type StatusFilter = Status | 'ALL';

const badgeClass: Record<Status, string> = {
  [Status.Draft]: styles.badgeDraft,
  [Status.Approved]: styles.badgeApproved,
  [Status.Cancelled]: styles.badgeCancelled,
};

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

  if (loading) return <p className={styles.page}>Loading…</p>;
  if (error) {
    return <p className={`${styles.page} ${styles.error}`}>Error: {error}</p>;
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
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Invoices</h1>
        <Link to="/invoices/new" className={styles.newButton}>
          + New Invoice
        </Link>
      </header>

      <div className={styles.toolbar}>
        <select
          className={styles.select}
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

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Invoice No</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Status</th>
              <th className={styles.cellRight}>Grand Total</th>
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
                      <Link to="/invoices/new" className={styles.link}>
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
                  <span className={`${styles.badge} ${badgeClass[invoice.status]}`}>
                    {StatusLabels[invoice.status]}
                  </span>
                </td>
                <td className={styles.cellRight}>
                  {formatMoney(calcTotals(invoice.lineItems , invoice.vatIncluded).grandTotal)}
                </td>
                <td>
                  <div className={styles.actions}>
                                        <Link
                      to={`/invoices/${invoice.id}`}
                      className={styles.link}
                    >
                      Edit
                    </Link>
                    {invoice.status === Status.Draft && (
                      <Link
                        to={`/invoices/new?copyFrom=${invoice.id}`}
                        className={styles.link}
                      >
                        Copy
                      </Link>
                    )}
                    <button
                      type="button"
                      className={`${styles.link} ${styles.linkDanger}`}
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