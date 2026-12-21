import {Link} from 'react-router-dom';

function InvoiceCard() {
  return (
    <div>
      <h1>Invoice Card</h1>
      <Link to="/invoices">Back to list</Link>
    </div>
  );
}

export default InvoiceCard;