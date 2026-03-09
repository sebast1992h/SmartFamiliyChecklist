import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const initialForm = {
  name: '',
  days: '7',
  vacationCategoryId: ''
};

export default function NewChecklist() {
  const navigate = useNavigate();
  const [vacationCategories, setVacationCategories] = useState([]);
  const [persons, setPersons] = useState([]);
  const [selectedPersonIds, setSelectedPersonIds] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [catRes, persRes] = await Promise.all([
          fetch('/api/vacation-categories'),
          fetch('/api/person')
        ]);
        if (!catRes.ok || !persRes.ok) throw new Error('Fehler beim Laden der Daten');
        const catData = await catRes.json();
        const persData = await persRes.json();
        setVacationCategories(catData);
        const personsList = Array.isArray(persData) ? persData : [];
        setPersons(personsList);
        setSelectedPersonIds(personsList.map((p) => p.id));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) return;

    const days = Number(form.days || 1);
    if (!Number.isFinite(days) || days < 1) {
      setError('Bitte gueltige Tage groesser als 0 eingeben.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name.trim(),
        days,
        vacationCategoryId: form.vacationCategoryId ? Number(form.vacationCategoryId) : null,
        isArchived: false,
        selectedPersonIds
      };

      const res = await fetch('/api/checklists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        let message = 'Fehler beim Erstellen der Checkliste';
        try {
          const errorData = await res.json();
          if (errorData?.error) message = errorData.error;
        } catch {
          // ignore parse errors and use fallback message
        }
        throw new Error(message);
      }
      navigate('/checklists');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Neue Checkliste</h1>
        </div>
      </div>

      {loading && <div>Lade Urlaubsarten ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}

      {!loading && (
        <section className="bg-white rounded-xl shadow p-6 space-y-4 dark:bg-darkcard dark:text-darktext">
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name der Checkliste</label>
              <input
                className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                value={form.name}
                onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
                placeholder="z.B. Sommerurlaub Italien"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Dauer (Tage)</label>
              <input
                type="number"
                min="1"
                className="w-full border rounded px-3 py-2 bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                value={form.days}
                onChange={(event) => setForm((prev) => ({ ...prev, days: event.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Urlaubsart</label>
              <select
                className="w-full border rounded px-3 py-2 bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                value={form.vacationCategoryId}
                onChange={(event) => setForm((prev) => ({ ...prev, vacationCategoryId: event.target.value }))}
              >
                <option value="">Keine Auswahl</option>
                {vacationCategories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>

            {persons.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Wer kommt mit?</label>
                <div className="space-y-2">
                  {persons.map((person) => (
                    <label key={person.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedPersonIds.includes(person.id)}
                        onChange={(e) => {
                          setSelectedPersonIds((prev) =>
                            e.target.checked
                              ? [...prev, person.id]
                              : prev.filter((id) => id !== person.id)
                          );
                        }}
                      />
                      {person.name}{person.role ? ` (${person.role})` : ''}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                disabled={saving}
              >
                {saving ? 'Erstelle ...' : 'Checkliste erstellen'}
              </button>
              <Link
                to="/checklists"
                className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
              >
                Abbrechen
              </Link>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
