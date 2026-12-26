import { useFormikContext } from 'formik';
import { useState } from 'react';
import {
  STATUS_OPTIONS,
  type Customer,
  type InvoiceForm,
} from '../../../types/invoice.types';
import CustomerModal from '../modal/CustomerModal';
import styles from './Header.module.scss';

function Header() {
  const { values, errors, touched, handleChange, handleBlur, setValues } =
    useFormikContext<InvoiceForm>();

  const [customerModalOpen, setCustomerModalOpen] = useState<boolean>(false);

  const handleSelectCustomer = (customer: Customer) => {
    setValues({
      ...values,
      customerId: customer.id,
      customerName: customer.name,
    });
    setCustomerModalOpen(false);
  };

  const invoiceNoError = touched.invoiceNo && errors.invoiceNo;
  const customerError = touched.customerId && errors.customerId;
  const dateError = touched.date && errors.date;
  const dueDateError = touched.dueDate && errors.dueDate;

  return (
    <section className={styles.grid}>
      <div className={styles.field}>
        <label htmlFor="invoiceNo" className={styles.label}>
          Invoice No
        </label>
        <input
          id="invoiceNo"
          name="invoiceNo"
          type="text"
          className={`${styles.input} ${invoiceNoError ? styles.inputError : ''}`}
          value={values.invoiceNo}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {invoiceNoError && <span className={styles.fieldError}>{errors.invoiceNo}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="customerName" className={styles.label}>
          Customer
        </label>
        <div className={styles.customerRow}>
          <input
            id="customerName"
            type="text"
            readOnly
            placeholder="Select a customer"
            className={`${styles.input} ${customerError ? styles.inputError : ''}`}
            value={values.customerName}
          />
          <button
            type="button"
            className={styles.selectButton}
            onClick={() => setCustomerModalOpen(true)}
          >
            Select
          </button>
        </div>
        {customerError && <span className={styles.fieldError}>{errors.customerId}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="date" className={styles.label}>
          Date
        </label>
        <input
          id="date"
          name="date"
          type="date"
          className={`${styles.input} ${dateError ? styles.inputError : ''}`}
          value={values.date}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {dateError && <span className={styles.fieldError}>{errors.date}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="dueDate" className={styles.label}>
          Due Date
        </label>
        <input
          id="dueDate"
          name="dueDate"
          type="date"
          className={`${styles.input} ${dueDateError ? styles.inputError : ''}`}
          value={values.dueDate}
          onChange={handleChange}
          onBlur={handleBlur}
        />
        {dueDateError && <span className={styles.fieldError}>{errors.dueDate}</span>}
      </div>

      <div className={styles.field}>
        <label htmlFor="status" className={styles.label}>
          Status
        </label>
        <select
          id="status"
          name="status"
          className={styles.input}
          value={values.status}
          onChange={handleChange}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {customerModalOpen && (
        <CustomerModal
          onSelect={handleSelectCustomer}
          onClose={() => setCustomerModalOpen(false)}
        />
      )}
    </section>
  );
}

export default Header;