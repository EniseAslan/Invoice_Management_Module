import {Navigate,Route,Routes} from 'react-router-dom'
import InvoiceList from './features/invoice/list/InvoiceList'
import InvoiceCard from './features/invoice/card/InvoiceCard' 


function App() {
  return (
  <Routes>
      <Route path="/" element={<Navigate to="/invoices" replace />} />
      <Route path="/invoices" element={<InvoiceList />} />
      <Route path="/invoices/new" element={<InvoiceCard />} />
      <Route path="/invoices/:id" element={<InvoiceCard />} />
    </Routes>
  )
}

export default App
