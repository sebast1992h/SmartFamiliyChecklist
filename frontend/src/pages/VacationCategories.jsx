import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const emptyForm = { id: null, name: '', icon: '' };

export default function VacationCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/vacation-categories');
      if (!res.ok) throw new Error('Fehler beim Laden der Urlaubsarten');
      setCategories(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), icon: form.icon.trim() || null };
      const url = form.id ? `/api/vacation-categories/${form.id}` : '/api/vacation-categories';
      const method = form.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Fehler beim Speichern der Urlaubsart');
      setForm(emptyForm);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (category) => {
    setForm({
      id: category.id,
      name: category.name || '',
      icon: category.icon || ''
    });
  };

  const onDelete = async (categoryId) => {
    try {
      const impactRes = await fetch(`/api/vacation-categories/${categoryId}/delete-impact`);
      if (!impactRes.ok) throw new Error('Fehler beim Laden der Loesch-Auswirkungen');
      const impact = await impactRes.json();

      const confirmed = window.confirm(
        `Urlaubsart wirklich loeschen?\n\n` +
        `Zugeordnete Items: ${impact.assignedItemsCount}\n` +
        `Betroffene Checklisten: ${impact.linkedChecklistsCount}`
      );
      if (!confirmed) return;

      const res = await fetch(`/api/vacation-categories/${categoryId}?force=true`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Fehler beim Loeschen der Urlaubsart');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto mt-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Urlaubsarten</h1>
        </div>
        <span className="text-sm text-gray-500 dark:text-darkmuted">Reisetypen fuer Checklisten</span>
      </div>

      {loading && <div>Lade Urlaubsarten ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}

      {!loading && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <section className="bg-white rounded-xl shadow p-6 space-y-4 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold">Urlaubsart anlegen</h2>
            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={form.name}
                  onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="z.B. Strandurlaub"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Icon (optional)</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={form.icon}
                  onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value }))}
                  placeholder="z.B. sun"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                  disabled={saving}
                >
                  {form.id ? 'Aktualisieren' : 'Hinzufuegen'}
                </button>
                {form.id && (
                  <button
                    type="button"
                    className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                    onClick={() => setForm(emptyForm)}
                  >
                    Abbrechen
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="bg-white rounded-xl shadow p-6 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold mb-4">Vorhandene Urlaubsarten</h2>
            <ul className="divide-y">
              {categories.map((category) => (
                <li key={category.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{category.name}</div>
                    {category.icon && <div className="text-xs text-gray-500 dark:text-darkmuted">Icon: {category.icon}</div>}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/vacation-categories/${category.id}/items`}
                      className="text-sm px-3 py-1 rounded bg-primary-100 hover:bg-primary-200 text-primary-700"
                    >
                      Items zuordnen
                    </Link>
                    <button
                      className="text-sm px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                      onClick={() => onEdit(category)}
                    >
                      Bearbeiten
                    </button>
                    <button
                      className="text-sm px-3 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                      onClick={() => onDelete(category.id)}
                    >
                      Loeschen
                    </button>
                  </div>
                </li>
              ))}
              {categories.length === 0 && (
                <li className="py-3 text-sm text-gray-500">Keine Urlaubsarten vorhanden.</li>
              )}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
