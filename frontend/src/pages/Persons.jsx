import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Persons() {
  const [persons, setPersons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', role: '' });
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    fetch('/api/person')
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data?.error || 'Fehler beim Laden der Personen');
        }
        return data;
      })
      .then((data) => setPersons(Array.isArray(data) ? data : []))
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="flex flex-col gap-3 mb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Personen</h1>
        </div>
        <button
          className="bg-primary-500 hover:bg-primary-700 text-white px-4 py-2 rounded font-semibold transition-all"
          onClick={() => setShowModal(true)}
        >
          Person hinzufuegen
        </button>
      </div>
      {loading && <div>Lade Personen ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}
      <ul className="bg-white rounded-xl shadow divide-y divide-gray-200 dark:bg-darkcard dark:divide-gray-700">
        {persons.map(person => (
          <li key={person.id} className="p-4 flex flex-col md:flex-row md:items-center md:justify-between">
            <span>
              <span className="font-semibold">{person.name}</span> <span className="text-gray-500 dark:text-darkmuted">({person.role})</span>
            </span>
          </li>
        ))}
        {(!loading && persons.length === 0) && (
          <li className="p-4 text-gray-500 dark:text-darkmuted">Keine Personen vorhanden.</li>
        )}
      </ul>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md relative animate-fade-in dark:bg-darkcard dark:text-darktext">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-xl"
              onClick={() => { setShowModal(false); setFormError(null); }}
              title="Schließen"
            >
              &times;
            </button>
            <h2 className="text-xl font-bold mb-4">Neue Person anlegen</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setFormError(null);
                if (!form.name.trim() || !form.role.trim()) {
                  setFormError('Name und Rolle sind erforderlich.');
                  return;
                }
                try {
                  const res = await fetch('/api/person', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(form)
                  });
                  if (!res.ok) throw new Error('Fehler beim Anlegen');
                  const newPerson = await res.json();
                  setPersons(p => [...p, newPerson]);
                  setShowModal(false);
                  setForm({ name: '', role: '' });
                } catch (err) {
                  setFormError(err.message);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  required
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Rolle</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={form.role}
                  onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  required
                />
              </div>
              {formError && <div className="text-red-500 text-sm">{formError}</div>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                  onClick={() => { setShowModal(false); setFormError(null); }}
                >Abbrechen</button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                >Anlegen</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
