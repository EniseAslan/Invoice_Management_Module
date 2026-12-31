import { useFormikContext } from 'formik';
import { useMemo } from 'react';
import type { InvoiceForm } from '../../../types/invoice.types';
import { calcTotals, formatMoney } from '../../../utils/_project/invoice';
import styles from './Totals.module.scss';

function Totals() {
  const { values } = useFormikContext<InvoiceForm>();

  const { subtotal, discountTotal, vatTotal, grandTotal } = useMemo(
    () => calcTotals(values.lineItems, values.vatIncluded),
    [values.lineItems, values.vatIncluded],
  );

  return (
    <section className={styles.totals}>
      <dl className={styles.list}>
        <div className={styles.row}>
          <dt>Subtotal</dt>
          <dd>{formatMoney(subtotal)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Discount</dt>
          <dd>-{formatMoney(discountTotal)}</dd>
        </div>
        <div className={styles.row}>
          <dt>VAT</dt>
          <dd>{formatMoney(vatTotal)}</dd>
        </div>
        <div className={`${styles.row} ${styles.grand}`}>
          <dt>Grand Total</dt>
          <dd>{formatMoney(grandTotal)}</dd>
        </div>
      </dl>
    </section>
  );
}

export default Totals;