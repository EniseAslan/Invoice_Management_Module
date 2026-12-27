import { useEffect, useState } from 'react';
import { getProducts } from '../../../api/invoice.api';
import Modal from '../../../components/Modal';
import type { Product } from '../../../types/invoice.types';
import { formatMoney } from '../../../utils/_project/invoice';
import styles from './ProductModal.module.scss';

interface ProductModalProps {
  onSelect: (product: Product) => void;
  onClose: () => void;
}

function ProductModal({ onSelect, onClose }: ProductModalProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <Modal title="Select product" onClose={onClose}>
      {loading && <p className={styles.message}>Loading…</p>}
      {error && <p className={`${styles.message} ${styles.error}`}>Error: {error}</p>}
      {!loading && !error && products.length === 0 && (
        <p className={styles.message}>No products found.</p>
      )}
      <ul className={styles.list}>
        {products.map((product) => (
          <li key={product.id}>
            <button
              type="button"
              className={styles.item}
              onClick={() => onSelect(product)}
            >
              <span>{product.name}</span>
              <span className={styles.price}>{formatMoney(product.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

export default ProductModal;