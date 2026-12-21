import { Link } from 'react-router-dom';

function InvoiceList() {
  return (
    <div>
      <h1>Invoices</h1>
      <Link to="/invoices/new">New Invoice</Link>
    </div>
  );
}

export default InvoiceList;