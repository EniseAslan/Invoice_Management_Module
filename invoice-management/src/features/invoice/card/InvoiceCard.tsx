import { FormikProvider, useFormik } from "formik";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import * as Yup from "yup";
import {
  createInvoice,
  getInvoice,
  updateInvoice,
} from "../../../api/invoice.api";
import { useNotification } from "../../../components/useNotification";
import {
  Status,
  VAT_RATES,
  type Invoice,
  type InvoiceForm,
} from "../../../types/invoice.types";
import Header from "./Header";
import styles from "./InvoiceCard.module.scss";
import LineItems from "./LineItems";
import Totals from "./Totals";

const lineSchema = Yup.object({
  productId: Yup.number()
    .min(1, "Select a product")
    .required("Select a product"),
  quantity: Yup.number()
    .typeError("Enter a number")
    .moreThan(0, "Must be greater than 0")
    .required("Required"),
  unitPrice: Yup.number()
    .typeError("Enter a number")
    .min(0, "Cannot be negative")
    .required("Required"),
  discountRate: Yup.number()
    .typeError("Enter a number")
    .min(0, "Cannot be negative")
    .max(100, "Cannot exceed 100")
    .required("Required"),
  vatRate: Yup.number().oneOf(VAT_RATES, "Invalid VAT rate").required(),
});

const validationSchema = Yup.object({
  invoiceNo: Yup.string().trim().required("Invoice no is required").max(30),
  customerId: Yup.number()
    .min(1, "Customer is required")
    .required("Customer is required"),
  date: Yup.string().required("Date is required"),
  dueDate: Yup.string()
    .required("Due date is required")
    .test(
      "due-after-date",
      "Due date cannot be before the invoice date",
      (value, ctx) => !value || !ctx.parent.date || value >= ctx.parent.date,
    ),
  lineItems: Yup.array().of(lineSchema).min(1, "At least one line is required"),
});

const emptyInvoice: InvoiceForm = {
  invoiceNo: "",
  customerId: 0,
  customerName: "",
  date: new Date().toISOString().slice(0, 10),
  dueDate: "",
  status: Status.Draft,
  lineItems: [],
  vatIncluded: false,
};

const toForm = (invoice: Invoice): InvoiceForm => ({
  invoiceNo: invoice.invoiceNo,
  customerId: invoice.customerId,
  customerName: invoice.customerName,
  date: invoice.date,
  dueDate: invoice.dueDate,
  status: invoice.status,
  vatIncluded: invoice.vatIncluded ?? false,
  lineItems: invoice.lineItems.map((l) => ({
    ...l,
    discountRate: l.discountRate ?? 0,
  })),
});

function InvoiceCard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const invoiceId = id === undefined ? null : Number(id);

  const [loading, setLoading] = useState<boolean>(invoiceId !== null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const formik = useFormik<InvoiceForm>({
    initialValues: emptyInvoice,
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (invoiceId === null) {
          await createInvoice(values);
        } else {
          await updateInvoice(invoiceId, values);
        }
        notify("Record saved");
        navigate("/invoices");
      } catch {
        notify("Save failed. Please try again.", "error");
      }
    },
  });

  const { setValues } = formik;

  useEffect(() => {
    if (invoiceId === null) return;

    const load = async () => {
      try {
        const invoice = await getInvoice(invoiceId);
        await setValues(toForm(invoice));
      } catch {
        setLoadError("Invoice not found.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [invoiceId, setValues]);

  if (loading) return <p className={styles.page}>Loading…</p>;

  if (loadError) {
    return (
      <div className={styles.page}>
        <p className={styles.error}>{loadError}</p>
        <Link to="/invoices" className={styles.secondary}>
          Back to list
        </Link>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>
        {invoiceId === null ? "New Invoice" : "Edit Invoice"}
      </h1>

      <FormikProvider value={formik}>
        <form className={styles.card} onSubmit={formik.handleSubmit} noValidate>
          <Header />
          <LineItems />
          <Totals />

          <div className={styles.actions}>
            <Link to="/invoices" className={styles.secondary}>
              Cancel
            </Link>
            <button
              type="submit"
              className={styles.primary}
              disabled={formik.isSubmitting}
            >
              Save
            </button>
          </div>
        </form>
      </FormikProvider>
    </div>
  );
}

export default InvoiceCard;
