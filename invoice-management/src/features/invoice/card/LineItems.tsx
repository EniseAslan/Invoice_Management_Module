import { FieldArray, getIn, useFormikContext } from "formik";
import { useState } from "react";
import {
  VAT_RATES,
  type InvoiceForm,
  type InvoiceLine,
  type Product,
} from "../../../types/invoice.types";
import { formatMoney, lineTotal } from "../../../utils/_project/invoice";
import ProductModal from "../modal/ProductModal";
import styles from "./LineItems.module.scss";

const emptyLine: InvoiceLine = {
  productId: 0,
  productName: "",
  quantity: 1,
  unitPrice: 0,
  discountRate: 0,
  vatRate: 20,
};

interface LineItemRowProps {
  index: number;
  line: InvoiceLine;
  onRemove: () => void;
}

function LineItemRow({ index, line, onRemove }: LineItemRowProps) {
  const { values, errors, touched, handleChange, handleBlur, setFieldValue } =
    useFormikContext<InvoiceForm>();

  const [productModalOpen, setProductModalOpen] = useState<boolean>(false);

  const path = `lineItems.${index}`;

  const fieldError = (field: keyof InvoiceLine): string | undefined => {
    const error: unknown = getIn(errors, `${path}.${field}`);
    const isTouched: unknown = getIn(touched, `${path}.${field}`);
    return isTouched && typeof error === "string" ? error : undefined;
  };

  const productError = fieldError("productId");
  const quantityError = fieldError("quantity");
  const priceError = fieldError("unitPrice");
  const discountError = fieldError("discountRate");

  const selectProduct = (product: Product) => {
    const next = values.lineItems.map((l, idx) =>
      idx === index
        ? {
            ...l,
            productId: product.id,
            productName: product.name,
            unitPrice: product.price,
          }
        : l,
    );
    setFieldValue("lineItems", next);
    setProductModalOpen(false);
  };

  return (
    <div className={styles.row}>
      <div className={`${styles.cell} ${styles.product}`}>
        <span className={styles.cellLabel}>Product</span>
        <div className={styles.productRow}>
          <input
            type="text"
            readOnly
            placeholder="Select a product"
            className={`${styles.input} ${productError ? styles.inputError : ""}`}
            value={line.productName}
          />
          <button
            type="button"
            className={styles.selectButton}
            onClick={() => setProductModalOpen(true)}
          >
            Select
          </button>
        </div>
        {productError && (
          <span className={styles.fieldError}>{productError}</span>
        )}
      </div>

      <div className={`${styles.cell} ${styles.quantity}`}>
        <span className={styles.cellLabel}>Quantity</span>
        <input
          name={`${path}.quantity`}
          type="number"
          min="1"
          step="1"
          className={`${styles.input} ${quantityError ? styles.inputError : ""}`}
          value={line.quantity}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={(e) => e.target.select()}
        />
        {quantityError && (
          <span className={styles.fieldError}>{quantityError}</span>
        )}
      </div>

      <div className={`${styles.cell} ${styles.price}`}>
        <span className={styles.cellLabel}>Unit Price</span>
        <input
          name={`${path}.unitPrice`}
          type="number"
          min="0"
          step="0.01"
          className={`${styles.input} ${priceError ? styles.inputError : ""}`}
          value={line.unitPrice}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={(e) => e.target.select()}
        />
        {priceError && <span className={styles.fieldError}>{priceError}</span>}
      </div>

      <div className={`${styles.cell} ${styles.discount}`}>
        <span className={styles.cellLabel}>Discount %</span>
        <input
          name={`${path}.discountRate`}
          type="number"
          min="0"
          max="100"
          step="1"
          className={`${styles.input} ${discountError ? styles.inputError : ""}`}
          value={line.discountRate}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={(e) => e.target.select()}
        />
        {discountError && (
          <span className={styles.fieldError}>{discountError}</span>
        )}
      </div>

      <div className={`${styles.cell} ${styles.vat}`}>
        <span className={styles.cellLabel}>VAT %</span>
        <select
          name={`${path}.vatRate`}
          className={styles.input}
          value={line.vatRate}
          onChange={(e) =>
            setFieldValue(`${path}.vatRate`, Number(e.target.value))
          }
        >
          {VAT_RATES.map((rate) => (
            <option key={rate} value={rate}>
              {rate}
            </option>
          ))}
        </select>
      </div>

      <div className={`${styles.cell} ${styles.total}`}>
        <span className={styles.cellLabel}>Line Total</span>
        <span className={styles.totalValue}>
          {formatMoney(lineTotal(line))}
        </span>
      </div>

      <div className={`${styles.cell} ${styles.action}`}>
        <button
          type="button"
          className={styles.removeButton}
          onClick={onRemove}
          aria-label="Remove row"
        >
          ×
        </button>
      </div>

      {productModalOpen && (
        <ProductModal
          onSelect={selectProduct}
          onClose={() => setProductModalOpen(false)}
        />
      )}
    </div>
  );
}

function LineItems() {
  const { values, errors, submitCount, handleChange } =
    useFormikContext<InvoiceForm>();

  const listError =
    submitCount > 0 && typeof errors.lineItems === "string"
      ? errors.lineItems
      : undefined;

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h2 className={styles.title}>Line items</h2>
        <label className={styles.toggle}>
          <input
            type="checkbox"
            name="vatIncluded"
            checked={values.vatIncluded}
            onChange={handleChange}
          />
          Unit prices include VAT
        </label>
      </div>

      <FieldArray name="lineItems">
        {({ push, remove }) => (
          <>
            <div className={styles.head}>
              <span className={styles.product}>Product</span>
              <span className={styles.quantity}>Quantity</span>
              <span className={styles.price}>Unit Price</span>
              <span className={styles.discount}>Discount %</span>
              <span className={styles.vat}>VAT %</span>
              <span className={`${styles.total} ${styles.right}`}>
                Line Total
              </span>
              <span className={styles.action} />
            </div>

            {values.lineItems.length === 0 && (
              <p className={styles.empty}>No lines yet. Add a row.</p>
            )}

            {listError && <p className={styles.listError}>{listError}</p>}

            {values.lineItems.map((line, i) => (
              <LineItemRow
                key={i}
                index={i}
                line={line}
                onRemove={() => remove(i)}
              />
            ))}

            <button
              type="button"
              className={styles.addButton}
              onClick={() => push({ ...emptyLine })}
            >
              + Add row
            </button>
          </>
        )}
      </FieldArray>
    </section>
  );
}

export default LineItems;
