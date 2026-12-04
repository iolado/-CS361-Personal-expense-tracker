import { useState } from 'react';

const API = 'http://localhost:8001/api';

async function requestService(service, payload) {
  const response = await fetch(`${API}/${service}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export default function MicroserviceDashboard({ expenses }) {
  const [category, setCategory] = useState('Food');
  const [limit, setLimit] = useState('150');
  const [month, setMonth] = useState(new Date().toLocaleDateString('en-CA').slice(0, 7));
  const [results, setResults] = useState({});
  const [error, setError] = useState('');
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('EUR');
  const [amount, setAmount] = useState('100');
  const [busy, setBusy] = useState(false);

  async function run(service, payload) {
    setBusy(true);
    setError('');
    try {
      const data = await requestService(service, { user_id: 'demo', ...payload });
      setResults(old => ({ ...old, [service]: data }));
    } catch (err) {
      setError(`${service}: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="card" aria-label="Microservice integration dashboard">
      <h2>Microservice Integrations</h2>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="form-group">
        <h3>Big Pool: Budget Tracker</h3>
        <label htmlFor="budget-category">Category</label>
        <select id="budget-category" value={category} onChange={e => setCategory(e.target.value)}>
          {['Food', 'Transportation', 'Shopping', 'Bills', 'Entertainment', 'Other'].map(c => <option key={c}>{c}</option>)}
        </select>
        <label htmlFor="budget-limit">Monthly Budget ($)</label>
        <input id="budget-limit" type="number" min="0.01" step="0.01" value={limit} onChange={e => setLimit(e.target.value)} />
        <button disabled={busy} onClick={() => run('budget', { action: 'set_budget', category, limit })}>Save Budget</button>{' '}
        <button disabled={busy} onClick={() => run('budget', { action: 'check_budget', category, expenses: expenses.filter(e => e.date.startsWith(month)) })}>Check Budget for Selected Month</button>
        {results.budget && <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(results.budget, null, 2)}</pre>}
      </div>
      <hr />
      <div className="form-group">
        <h3>Big Pool: Expense Summary</h3>
        <label htmlFor="summary-month">Select Month</label>
        <input id="summary-month" type="month" value={month} onChange={e => setMonth(e.target.value)} />
        <button disabled={busy} onClick={() => run('summary', { action: 'summarize', month, expenses })}>Generate Summary</button>
        {results.summary && <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(results.summary, null, 2)}</pre>}
      </div>
      <hr />
      <div className="form-group">
        <h3>Small Pool: Currency Conversion</h3>
        <label htmlFor="currency-from">From</label>
        <input id="currency-from" value={from} maxLength={3} onChange={e => setFrom(e.target.value.toUpperCase())} />
        <label htmlFor="currency-to">To</label>
        <input id="currency-to" value={to} maxLength={3} onChange={e => setTo(e.target.value.toUpperCase())} />
        <label htmlFor="currency-amount">Amount</label>
        <input id="currency-amount" type="number" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} />
        <button disabled={busy} onClick={() => run('currency', { from_currency: from, to_currency: to, original_amount: Number(amount) })}>Convert</button>
        {results.currency && <pre style={{whiteSpace:'pre-wrap'}}>{JSON.stringify(results.currency, null, 2)}</pre>}
      </div>
    </section>
  );
}
