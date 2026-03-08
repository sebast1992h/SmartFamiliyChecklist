import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const emptyCategoryForm = { id: null, name: '', color: '' };
const emptyItemForm = {
  id: null,
  name: '',
  factor: '1',
  isPerDay: false,
  itemCategoryIds: [],
  vacationCategoryIds: [],
  personIds: []
};

export default function Settings() {
  const [itemCategories, setItemCategories] = useState([]);
  const [vacationCategories, setVacationCategories] = useState([]);
  const [persons, setPersons] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [categoryForm, setCategoryForm] = useState(emptyCategoryForm);
  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [addToActive, setAddToActive] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [itemCategoryRes, vacationCategoryRes, personsRes, itemsRes] = await Promise.all([
        fetch('/api/item-categories'),
        fetch('/api/vacation-categories'),
        fetch('/api/person'),
        fetch('/api/master-items')
      ]);
      if (!itemCategoryRes.ok || !vacationCategoryRes.ok || !personsRes.ok || !itemsRes.ok) {
        throw new Error('Fehler beim Laden der Konfigurationsdaten');
      }
      const [itemCategoryData, vacationCategoryData, personsData, itemsData] = await Promise.all([
        itemCategoryRes.json(),
        vacationCategoryRes.json(),
        personsRes.json(),
        itemsRes.json()
      ]);
      setItemCategories(itemCategoryData);
      setVacationCategories(vacationCategoryData);
      setPersons(personsData);
      setItems(itemsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onCategorySubmit = async (event) => {
    event.preventDefault();
    if (!categoryForm.name.trim()) return;
    setSavingCategory(true);
    try {
      const payload = {
        name: categoryForm.name.trim(),
        color: categoryForm.color.trim() || null
      };
      const url = categoryForm.id
        ? `/api/item-categories/${categoryForm.id}`
        : '/api/item-categories';
      const method = categoryForm.id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Fehler beim Speichern der Kategorie');
      setCategoryForm(emptyCategoryForm);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingCategory(false);
    }
  };

  const onCategoryEdit = (category) => {
    setCategoryForm({
      id: category.id,
      name: category.name || '',
      color: category.color || ''
    });
  };

  const onCategoryDelete = async (categoryId) => {
    if (!window.confirm('Kategorie wirklich loeschen?')) return;
    try {
      const res = await fetch(`/api/item-categories/${categoryId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Fehler beim Loeschen der Kategorie');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const onItemSubmit = async (event) => {
    event.preventDefault();
    if (!itemForm.name.trim()) return;
    setSavingItem(true);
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
      setSavingItem(false);
    }
  };

  const onItemEdit = (item) => {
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

  const onItemDelete = async (itemId) => {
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
    <div className="max-w-6xl mx-auto mt-8 space-y-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Items & Regeln</h1>
        </div>
        <span className="text-sm text-gray-500 dark:text-darkmuted">Konfiguration von Items, Kategorien und Regeln</span>
      </div>

      {loading && <div>Lade Konfiguration ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}

      {!loading && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="bg-white rounded-xl shadow p-6 space-y-4 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold">Kategorien</h2>
            <form onSubmit={onCategorySubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={categoryForm.name}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="z.B. Kleidung"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Farbe (optional)</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={categoryForm.color}
                  onChange={(event) => setCategoryForm((prev) => ({ ...prev, color: event.target.value }))}
                  placeholder="#F59E0B"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                  disabled={savingCategory}
                >
                  {categoryForm.id ? 'Aktualisieren' : 'Hinzufuegen'}
                </button>
                {categoryForm.id && (
                  <button
                    type="button"
                    className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                    onClick={() => setCategoryForm(emptyCategoryForm)}
                  >
                    Abbrechen
                  </button>
                )}
              </div>
            </form>

            <ul className="divide-y">
              {itemCategories.map((category) => (
                <li key={category.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold">{category.name}</div>
                    {category.color && <div className="text-xs text-gray-500 dark:text-darkmuted">{category.color}</div>}
                  </div>
                  <div className="flex gap-2">
                    <button
                      className="text-sm px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                      onClick={() => onCategoryEdit(category)}
                    >
                      Bearbeiten
                    </button>
                    <button
                      className="text-sm px-3 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                      onClick={() => onCategoryDelete(category.id)}
                    >
                      Loeschen
                    </button>
                  </div>
                </li>
              ))}
              {itemCategories.length === 0 && (
                <li className="py-3 text-sm text-gray-500">Keine Kategorien vorhanden.</li>
              )}
            </ul>
          </section>

          <section className="bg-white rounded-xl shadow p-6 space-y-4 lg:col-span-2 dark:bg-darkcard dark:text-darktext">
            <h2 className="text-lg font-semibold">Items</h2>
            <form onSubmit={onItemSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Name</label>
                <input
                  className="w-full border rounded px-3 py-2 bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
                  value={itemForm.name}
                  onChange={(event) => setItemForm((prev) => ({ ...prev, name: event.target.value }))}
                  placeholder="z.B. T-Shirt"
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
              <div className="flex items-center gap-2 mt-6">
                <input
                  id="per-day"
                  type="checkbox"
                  checked={itemForm.isPerDay}
                  onChange={(event) => setItemForm((prev) => ({ ...prev, isPerDay: event.target.checked }))}
                />
                <label htmlFor="per-day" className="text-sm">Pro Tag berechnen</label>
              </div>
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
              <div className="md:col-span-2">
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
                <label className="flex items-center gap-2 text-sm md:col-span-2">
                  <input
                    type="checkbox"
                    checked={addToActive}
                    onChange={(e) => setAddToActive(e.target.checked)}
                  />
                  Auch zu aktiven Checklisten hinzufuegen
                </label>
              )}
              <div className="md:col-span-2 flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
                  disabled={savingItem}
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

            <div className="space-y-3">
              {items.map((item) => (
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
                        onClick={() => onItemEdit(item)}
                      >
                        Bearbeiten
                      </button>
                      <button
                        className="text-sm px-3 py-1 rounded bg-red-100 hover:bg-red-200 text-red-700"
                        onClick={() => onItemDelete(item.id)}
                      >
                        Loeschen
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {items.length === 0 && (
                <div className="text-sm text-gray-500">Keine Items vorhanden.</div>
              )}
            </div>
          </section>
        </div>
      )}

      {!loading && (
        <section className="bg-white rounded-xl shadow p-6 dark:bg-darkcard dark:text-darktext">
          <h2 className="text-lg font-semibold mb-2">Zuweisungsregeln</h2>
          <p className="text-sm text-gray-600 dark:text-darkmuted">
            Regeln werden aktuell ueber Faktor, Pro-Tag-Logik und die Zuordnung zu Kategorien gepflegt.
            Nutze die Item-Zuordnungen oben, um die Regeln fuer verschiedene Urlaubsarten zu definieren.
          </p>
          <div className="grid grid-cols-1 gap-4 mt-4 md:grid-cols-2">
            <div className="border rounded-lg p-4 dark:border-gray-700">
              <div className="font-semibold mb-2">Uebersicht nach Kategorie</div>
              {itemCategories.map((category) => (
                <div key={category.id} className="text-sm text-gray-600 dark:text-darkmuted">
                  {category.name}: {items.filter((item) => (item.itemCategories || []).some((c) => c.id === category.id)).length} Items
                </div>
              ))}
              {itemCategories.length === 0 && (
                <div className="text-sm text-gray-500 dark:text-darkmuted">Keine Kategorien vorhanden.</div>
              )}
            </div>
            <div className="border rounded-lg p-4 dark:border-gray-700">
              <div className="font-semibold mb-2">Uebersicht nach Urlaubsart</div>
              {vacationCategories.map((category) => (
                <div key={category.id} className="text-sm text-gray-600 dark:text-darkmuted">
                  {category.name}: {items.filter((item) => (item.vacationCategories || []).some((c) => c.id === category.id)).length} Items
                </div>
              ))}
              {vacationCategories.length === 0 && (
                <div className="text-sm text-gray-500 dark:text-darkmuted">Keine Urlaubsarten vorhanden.</div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
