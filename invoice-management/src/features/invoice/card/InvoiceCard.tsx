import { FormikProvider, useFormik } from 'formik';
import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import * as Yup from 'yup';
import {
  createInvoice,
  getInvoice,
  updateInvoice,
} from '../../../api/invoice.api';
import { useNotification } from '../../../components/useNotification';
import {
  Status,
  VAT_RATES,
  type Invoice,
  type InvoiceForm,
} from '../../../types/invoice.types';
import Header from './Header';
import styles from './InvoiceCard.module.scss';
import LineItems from './LineItems';
import Totals from './Totals';

const lineSchema = Yup.object({
  productId: Yup.number()
    .min(1, 'Select a product')
    .required('Select a product'),
  quantity: Yup.number()
    .typeError('Enter a number')
    .moreThan(0, 'Must be greater than 0')
    .required('Required'),
  unitPrice: Yup.number()
    .typeError('Enter a number')
    .min(0, 'Cannot be negative')
    .required('Required'),
  discountRate: Yup.number()
    .typeError('Enter a number')
    .min(0, 'Cannot be negative')
    .max(100, 'Cannot exceed 100')
    .required('Required'),
  vatRate: Yup.number().oneOf(VAT_RATES, 'Invalid VAT rate').required(),
});

const validationSchema = Yup.object({
  invoiceNo: Yup.string().trim().required('Invoice no is required').max(30),
  customerId: Yup.number()
    .min(1, 'Customer is required')
    .required('Customer is required'),
  date: Yup.string().required('Date is required'),
  dueDate: Yup.string()
    .required('Due date is required')
    .test(
      'due-after-date',
      'Due date cannot be before the invoice date',
      (value, ctx) => !value || !ctx.parent.date || value >= ctx.parent.date,
    ),
  lineItems: Yup.array()
    .of(lineSchema)
    .min(1, 'At least one line is required'),
});

const getToday = (): string => new Date().toISOString().slice(0, 10);

const emptyInvoice: InvoiceForm = {
  invoiceNo: '',
  customerId: 0,
  customerName: '',
  date: getToday(),
  dueDate: '',
  status: Status.Draft,
  vatIncluded: false,
  lineItems: [],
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

// Kopya: müşteri, satırlar ve KDV ayarı gelir; numara, tarihler ve durum sıfırlanır
const toCopyForm = (invoice: Invoice): InvoiceForm => ({
  ...toForm(invoice),
  invoiceNo: '',
  date: getToday(),
  dueDate: '',
  status: Status.Draft,
});

function InvoiceCard() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useNotification();

  const invoiceId = id === undefined ? null : Number(id);

  const copyFromParam = searchParams.get('copyFrom');
  const copyFromId =
    invoiceId === null && copyFromParam !== null ? Number(copyFromParam) : null;

  const sourceId = invoiceId ?? copyFromId;

  const [loading, setLoading] = useState<boolean>(sourceId !== null);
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
        notify('Record saved');
        navigate('/invoices');
      } catch {
        notify('Save failed. Please try again.', 'error');
      }
    },
  });

  const { setValues } = formik;

  useEffect(() => {
    if (sourceId === null) return;

    const load = async () => {
      try {
        const invoice = await getInvoice(sourceId);

        if (invoiceId !== null) {
          await setValues(toForm(invoice));
          return;
        }

        if (invoice.status !== Status.Draft) {
          setLoadError('Only draft invoices can be copied.');
          return;
        }
        await setValues(toCopyForm(invoice));
      } catch {
        setLoadError(
          invoiceId === null ? 'Invoice to copy not found.' : 'Invoice not found.',
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [sourceId, invoiceId, setValues]);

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

  let pageTitle = 'New Invoice';
  if (invoiceId !== null) {
    pageTitle = 'Edit Invoice';
  } else if (copyFromId !== null) {
    pageTitle = 'New Invoice (copy of a draft)';
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{pageTitle}</h1>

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