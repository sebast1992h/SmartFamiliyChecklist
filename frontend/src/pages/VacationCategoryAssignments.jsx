import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

export default function VacationCategoryAssignments() {
  const { id } = useParams();

  const [category, setCategory] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  const [filterName, setFilterName] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState('');
  const [filterPersonId, setFilterPersonId] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/vacation-categories/${id}/assignments`);
      if (!res.ok) throw new Error('Fehler beim Laden der Item-Zuordnung');
      const data = await res.json();
      setCategory(data.category);
      setItems(data.items || []);
      setSelectedIds([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const itemCategoryOptions = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      for (const categoryOption of item.itemCategories || []) {
        map.set(categoryOption.id, categoryOption);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  const personOptions = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      for (const person of item.persons || []) {
        map.set(person.id, person);
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (filterName && !item.name.toLowerCase().includes(filterName.toLowerCase())) return false;
      if (filterCategoryId && !(item.itemCategories || []).some((cat) => cat.id === Number(filterCategoryId))) return false;
      if (filterPersonId && !(item.persons || []).some((person) => person.id === Number(filterPersonId))) return false;
      return true;
    });
  }, [items, filterName, filterCategoryId, filterPersonId]);

  const alreadyAssignedVisibleCount = visibleItems.filter((item) => item.isAssigned).length;

  const isSelected = (itemId) => selectedIds.includes(itemId);

  const toggleSelected = (itemId) => {
    setSelectedIds((prev) => (
      prev.includes(itemId) ? prev.filter((idValue) => idValue !== itemId) : [...prev, itemId]
    ));
  };

  const selectAllVisibleNotAssigned = () => {
    const notAssignedIds = visibleItems
      .filter((item) => !item.isAssigned)
      .map((item) => item.id);
    setSelectedIds(notAssignedIds);
  };

  const clearSelection = () => {
    setSelectedIds([]);
  };

  const onAssignSelected = async () => {
    if (selectedIds.length === 0) return;

    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch(`/api/vacation-categories/${id}/assign-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemIds: selectedIds })
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || 'Fehler bei der Zuordnung');
      }

      const successMessage = `${payload.newlyAssignedCount} von ${payload.requestedCount} ausgewaehlten Items wurden neu zugeordnet.`;
      await loadData();
      setSuccess(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto mt-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/vacation-categories"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Items zuordnen</h1>
        </div>
        <span className="text-sm text-gray-500 dark:text-darkmuted">
          {category ? `Urlaubsart: ${category.name}` : 'Urlaubsart wird geladen ...'}
        </span>
      </div>

      {loading && <div>Lade Zuordnungsansicht ...</div>}
      {error && <div className="text-red-500">Fehler: {error}</div>}
      {success && <div className="text-green-600">{success}</div>}

      {!loading && category && (
        <div className="bg-white rounded-xl shadow p-6 space-y-5 dark:bg-darkcard dark:text-darktext">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              className="border rounded px-3 py-2 text-sm bg-white text-gray-900 placeholder-gray-400 dark:bg-darkcard dark:text-darktext dark:border-gray-700 dark:placeholder-darkmuted"
              placeholder="Nach Item filtern ..."
              value={filterName}
              onChange={(event) => setFilterName(event.target.value)}
            />
            <select
              className="border rounded px-3 py-2 text-sm bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
              value={filterCategoryId}
              onChange={(event) => setFilterCategoryId(event.target.value)}
            >
              <option value="">Alle Kategorien</option>
              {itemCategoryOptions.map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
              ))}
            </select>
            <select
              className="border rounded px-3 py-2 text-sm bg-white text-gray-900 dark:bg-darkcard dark:text-darktext dark:border-gray-700"
              value={filterPersonId}
              onChange={(event) => setFilterPersonId(event.target.value)}
            >
              <option value="">Alle Personen</option>
              {personOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}{option.role ? ` (${option.role})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 items-center justify-between text-sm">
            <div className="text-gray-600 dark:text-darkmuted">
              Sichtbar: {visibleItems.length} | Bereits zugeordnet: {alreadyAssignedVisibleCount} | Ausgewaehlt: {selectedIds.length}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                onClick={selectAllVisibleNotAssigned}
              >
                Alle sichtbaren (nicht zugeordnet) auswaehlen
              </button>
              <button
                type="button"
                className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                onClick={clearSelection}
              >
                Auswahl leeren
              </button>
              <button
                type="button"
                className="px-4 py-1.5 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold disabled:opacity-60"
                onClick={onAssignSelected}
                disabled={saving || selectedIds.length === 0}
              >
                {saving ? 'Speichere ...' : 'Ausgewaehlte Items additiv zuordnen'}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {visibleItems.map((item) => (
              <label
                key={item.id}
                className={`block border rounded-lg p-3 cursor-pointer ${item.isAssigned ? 'bg-green-50 border-green-200' : 'dark:border-gray-700'}`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected(item.id)}
                    onChange={() => toggleSelected(item.id)}
                    disabled={item.isAssigned}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="font-semibold">{item.name}</div>
                    <div className="text-xs text-gray-500 dark:text-darkmuted">
                      Kategorien: {(item.itemCategories || []).map((cat) => cat.name).join(', ') || 'Keine'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-darkmuted">
                      Personen: {(item.persons || []).map((person) => person.name).join(', ') || 'Keine'}
                    </div>
                    {item.isAssigned && (
                      <div className="text-xs text-green-700 mt-1">Bereits zugeordnet</div>
                    )}
                  </div>
                </div>
              </label>
            ))}
            {visibleItems.length === 0 && (
              <div className="text-sm text-gray-500">Keine Items fuer den aktuellen Filter gefunden.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
