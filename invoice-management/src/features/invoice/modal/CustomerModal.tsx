import { useEffect, useState } from 'react';
import { getCustomers } from '../../../api/invoice.api';
import Modal from '../../../components/Modal';
import type { Customer } from '../../../types/invoice.types';
import styles from './CustomerModal.module.scss';

interface CustomerModalProps {
  onSelect: (customer: Customer) => void;
  onClose: () => void;
}

function CustomerModal({ onSelect, onClose }: CustomerModalProps) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getCustomers();
        setCustomers(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Modal title="Select customer" onClose={onClose}>
      {loading && <p className={styles.message}>Loading…</p>}
      {error && <p className={`${styles.message} ${styles.error}`}>Error: {error}</p>}
      {!loading && !error && customers.length === 0 && (
        <p className={styles.message}>No customers found.</p>
      )}
      <ul className={styles.list}>
        {customers.map((customer) => (
          <li key={customer.id}>
            <button
              type="button"
              className={styles.item}
              onClick={() => onSelect(customer)}
            >
              {customer.name}
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

export default CustomerModal;