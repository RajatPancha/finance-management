import { useState } from 'react';
import { Download, Info, RotateCcw, Save, User } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Settings() {
  const {
    settings, income, expenses, recurringIncome, categories,
    updateSettings, exportData, resetData, notify,
  } = useFinance();
  const [name, setName] = useState(settings.profileName);
  const [email, setEmail] = useState(settings.profileEmail);
  const [errors, setErrors] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (event) => {
    event.preventDefault();
    const found = {};
    if (!name.trim()) found.name = 'Enter your name.';
    if (email.trim() && !EMAIL_PATTERN.test(email.trim())) found.email = 'Enter a valid email address.';
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    updateSettings({ profileName: name.trim(), profileEmail: email.trim() });
    notify('Profile saved');
  };

  const handleReset = () => {
    resetData();
    setConfirmReset(false);
    setName('Demo User');
    setEmail('demo@example.com');
  };

  return (
    <div className="page-stack">
      <PageHeader description="Profile, data and application information." />

      <div className="grid-2">
        <section className="glass-card">
          <h3 className="card-title"><User size={17} aria-hidden="true" /> Profile</h3>
          <p className="card-subtitle">Shown in the header. Stored only in this browser.</p>
          <form onSubmit={handleSave} noValidate className="form">
            <Input label="Name" value={name} onChange={(e) => { setName(e.target.value); setErrors({}); }} error={errors.name} required />
            <Input label="Email (optional)" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} error={errors.email} />
            <div className="form-actions form-actions-start">
              <Button type="submit" variant="primary" icon={Save}>Save profile</Button>
            </div>
          </form>
        </section>

        <section className="glass-card">
          <h3 className="card-title"><Info size={17} aria-hidden="true" /> Application</h3>
          <p className="card-subtitle">Personal Finance Tracker, version 1.0.0</p>
          <dl className="summary-list">
            <div><dt>Default currency</dt><dd>NPR (Nepalese Rupee), shown as Rs.</dd></div>
            <div><dt>Number format</dt><dd>Rs. 1,25,000</dd></div>
            <div><dt>Storage</dt><dd>This browser (localStorage)</dd></div>
            <div><dt>Income records</dt><dd>{income.length}</dd></div>
            <div><dt>Expense records</dt><dd>{expenses.length}</dd></div>
            <div><dt>Recurring schedules</dt><dd>{recurringIncome.length}</dd></div>
            <div><dt>Categories</dt><dd>{categories.length}</dd></div>
          </dl>
          <p className="muted-text">
            There is no account or sign-in. Your data never leaves this browser, and clearing site data removes it.
          </p>
        </section>
      </div>

      <section className="glass-card">
        <h3 className="card-title">Your data</h3>
        <div className="data-actions">
          <div>
            <h4>Export data</h4>
            <p>Download income, expenses, recurring schedules, categories and settings as a JSON file.</p>
            <Button icon={Download} onClick={exportData}>Export as JSON</Button>
          </div>
          <div>
            <h4>Reset data</h4>
            <p>Delete everything you added and restore the original demo data.</p>
            <Button variant="danger" icon={RotateCcw} onClick={() => setConfirmReset(true)}>Reset to demo data</Button>
          </div>
        </div>
      </section>

      {confirmReset && (
        <ConfirmDialog title="Reset all data?" confirmLabel="Reset data"
          message="All income, expenses, recurring schedules, categories and settings will be replaced with the original demo data. This cannot be undone. Export your data first if you want a backup."
          onCancel={() => setConfirmReset(false)} onConfirm={handleReset} />
      )}
    </div>
  );
}
