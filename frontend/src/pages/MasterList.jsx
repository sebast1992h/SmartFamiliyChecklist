import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const emptyItemForm = {
  id: null,
  name: '',
  factor: '1',
  isPerDay: false,
  itemCategoryIds: [],
  vacationCategoryIds: [],
  personIds: []
};

export default function MasterList() {
  const [items, setItems] = useState([]);
  const [itemCategories, setItemCategories] = useState([]);
  const [vacationCategories, setVacationCategories] = useState([]);
  const [persons, setPersons] = useState([]);
  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [addToActive, setAddToActive] = useState(false);

  // Filter state
  const [filterName, setFilterName] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [filterPersonId, setFilterPersonId] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [itemsRes, itemCategoryRes, vacationCategoryRes, personsRes] = await Promise.all([
        fetch('/api/master-items'),
        fetch('/api/item-categories'),
        fetch('/api/vacation-categories'),
        fetch('/api/person')
      ]);
      if (!itemsRes.ok || !itemCategoryRes.ok || !vacationCategoryRes.ok || !personsRes.ok) {
        throw new Error('Fehler beim Laden der Master-Checkliste');
      }
      const [itemsData, itemCategoriesData, vacationCategoriesData, personsData] = await Promise.all([
        itemsRes.json(),
        itemCategoryRes.json(),
        vacationCategoryRes.json(),
        personsRes.json()
      ]);
      setItems(itemsData);
      setItemCategories(itemCategoriesData);
      setVacationCategories(vacationCategoriesData);
      setPersons(personsData);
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
    if (!itemForm.name.trim()) return;
    setSaving(true);
    try {
      const payload = {
        name: itemForm.name.trim(),
        factor: Number(itemForm.factor || 1),
        isPerDay: Boolean(itemForm.isPerDay),
        itemCategoryIds: itemForm.itemCategoryIds,
        vacationCategoryIds: itemForm.vacationCategoryIds,
        personIds: itemForm.personIds,
        addToActiveChecklists: !itemForm.id && addToActive
      };
      const url = itemForm.id ? `/api/master-items/${itemForm.id}` : '/api/master-items';
      const method = itemForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Fehler beim Speichern des Items');
      setItemForm(emptyItemForm);
      setAddToActive(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item) => {
    setItemForm({
      id: item.id,
      name: item.name || '',
      factor: String(item.factor ?? 1),
      isPerDay: Boolean(item.isPerDay),
      itemCategoryIds: (item.itemCategories || []).map((category) => category.id),
      vacationCategoryIds: (item.vacationCategories || []).map((category) => category.id),
      personIds: (item.persons || []).map((person) => person.id)
    });
  };

  const onDelete = async (itemId) => {
    if (!window.confirm('Item wirklich loeschen?')) return;
    try {
      const res = await fetch(`/api/master-items/${itemId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Fehler beim Loeschen des Items');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMultiSelect = (event, key) => {
    const ids = Array.from(event.target.selectedOptions).map((option) => Number(option.value));
    setItemForm((prev) => ({ ...prev, [key]: ids }));
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Master-Checkliste</h1>
        </div>
        <span className="text-sm text-gray-500 dark:text-darkmuted">Globale Items fuer alle Checklisten</span>
      </div>

      {loading && <div>Lade Master-Checkliste ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}

      {!loading && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="bg-white rounded-xl shadow p-6 space-y-4 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold">Item anlegen</h2>
            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={itemForm.name}
                  onChange={(event) => setItemForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="z.B. Zahnbuerste"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Faktor</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                  type="number"
                  step="0.1"
                  min="0"
                  value={itemForm.factor}
                  onChange={(event) => setItemForm((prev) => ({ ...prev, factor: event.target.value }))}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={itemForm.isPerDay}
                  onChange={(event) => setItemForm((prev) => ({ ...prev, isPerDay: event.target.checked }))}
                />
                Pro Tag berechnen
              </label>
              <div>
                <label className="block text-sm font-medium mb-1">Item Kategorien</label>
                <select
                  multiple
                  className="w-full border rounded px-3 py-2 min-h-[120px] bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                  value={itemForm.itemCategoryIds.map(String)}
                  onChange={(event) => handleMultiSelect(event, 'itemCategoryIds')}
                >
                  {itemCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Urlaubsarten</label>
                <select
                  multiple
                  className="w-full border rounded px-3 py-2 min-h-[120px] bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                  value={itemForm.vacationCategoryIds.map(String)}
                  onChange={(event) => handleMultiSelect(event, 'vacationCategoryIds')}
                >
                  {vacationCategories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Personen-Zuordnung (optional)</label>
                <select
                  multiple
                  className="w-full border rounded px-3 py-2 min-h-[120px] bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                  value={itemForm.personIds.map(String)}
                  onChange={(event) => handleMultiSelect(event, 'personIds')}
                >
                  {persons.map((person) => (
                    <option key={person.id} value={person.id}>{person.name}{person.role ? ` (${person.role})` : ''}</option>
                  ))}
                </select>
              </div>
              {!itemForm.id && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={addToActive}
                    onChange={(e) => setAddToActive(e.target.checked)}
                  />
                  Auch zu aktiven Checklisten hinzufuegen
                </label>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                  disabled={saving}
                >
                  {itemForm.id ? 'Aktualisieren' : 'Hinzufuegen'}
                </button>
                {itemForm.id && (
                  <button
                    type="button"
                    className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                    onClick={() => setItemForm(emptyItemForm)}
                  >
                    Abbrechen
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="bg-white rounded-xl shadow p-6 space-y-4 lg:col-span-2 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold">Item Uebersicht</h2>

            {/* Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                className="border rounded px-3 py-2 text-sm bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                placeholder="Nach Item filtern..."
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
              />
              <select
                className="border rounded px-3 py-2 text-sm bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                value={filterCategoryId}
                onChange={(e) => setFilterCategoryId(e.target.value)}
              >
                <option value="">Alle Kategorien</option>
                {itemCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <select
                className="border rounded px-3 py-2 text-sm bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
                value={filterPersonId}
                onChange={(e) => setFilterPersonId(e.target.value)}
              >
                <option value="">Alle Personen</option>
                {persons.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}{p.role ? ` (${p.role})` : ''}</option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              {items
                .filter((item) => {
                  if (filterName && !item.name.toLowerCase().includes(filterName.toLowerCase())) return false;
                  if (filterCategoryId && !(item.itemCategories || []).some((c) => c.id === Number(filterCategoryId))) return false;
                  if (filterPersonId && !(item.persons || []).some((p) => p.id === Number(filterPersonId))) return false;
                  return true;
                })
                .map((item) => (
                <div key={item.id} className="border rounded-lg p-4 dark:border-gray-700">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-sm text-gray-500 dark:text-darkmuted">
                        Faktor: {item.factor} {item.isPerDay ? '(pro Tag)' : '(fix)'}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 dark:text-darkmuted">
                        Kategorien: {(item.itemCategories || []).map((category) => category.name).join(', ') || 'Keine'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-darkmuted">
                        Urlaubsarten: {(item.vacationCategories || []).map((category) => category.name).join(', ') || 'Alle'}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-darkmuted">
                        Personen: {(item.persons || []).map((person) => person.name).join(', ') || 'Keine'}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        className="text-sm px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                        onClick={() => onEdit(item)}
                      >
                        Bearbeiten
                      </button>
                      <button
                        className="text-sm px-3 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                        onClick={() => onDelete(item.id)}
                      >
                        Loeschen
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {items.filter((item) => {
                if (filterName && !item.name.toLowerCase().includes(filterName.toLowerCase())) return false;
                if (filterCategoryId && !(item.itemCategories || []).some((c) => c.id === Number(filterCategoryId))) return false;
                if (filterPersonId && !(item.persons || []).some((p) => p.id === Number(filterPersonId))) return false;
                return true;
              }).length === 0 && (
                <div className="text-sm text-gray-500">Keine Items gefunden.</div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
