import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function Checklists() {
  const [showArchived, setShowArchived] = useState(false);
  const [showCheckedItems, setShowCheckedItems] = useState(false);
  const [checklists, setChecklists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalChecklistId, setModalChecklistId] = useState(null);
  const [modalName, setModalName] = useState('');
  const [modalCategoryId, setModalCategoryId] = useState('');
  const [modalPersonId, setModalPersonId] = useState('');
  const [modalQuantity, setModalQuantity] = useState(1);
  const [categories, setCategories] = useState([]);
  const [persons, setPersons] = useState([]);
  const [modalSaving, setModalSaving] = useState(false);

  const loadData = async (archived) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/checklists?archived=${archived}`);
      if (!res.ok) throw new Error('Fehler beim Laden der Checklisten');
      setChecklists(await res.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(showArchived);
  }, [showArchived]);

  const toggleChecklistItem = async (itemId, checked) => {
    setError(null);
    setChecklists((prev) =>
      prev.map((checklist) => ({
        ...checklist,
        items: (checklist.items || []).map((item) =>
          item.id === itemId ? { ...item, isChecked: checked } : item
        )
      }))
    );

    try {
      const res = await fetch(`/api/checklistitem/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isChecked: checked })
      });
      if (!res.ok) throw new Error('Fehler beim Aktualisieren des Items');
    } catch (err) {
      setError(err.message);
      await loadData(showArchived);
    }
  };

  const archiveChecklist = async (checklistId) => {
    setError(null);
    try {
      const res = await fetch(`/api/checklists/${checklistId}/archive`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: true })
      });
      if (!res.ok) throw new Error('Fehler beim Archivieren der Checkliste');
      await loadData(showArchived);
    } catch (err) {
      setError(err.message);
    }
  };

  const restoreChecklist = async (checklistId) => {
    setError(null);
    try {
      const res = await fetch(`/api/checklists/${checklistId}/archive`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: false })
      });
      if (!res.ok) throw new Error('Fehler beim Wiederherstellen der Checkliste');
      await loadData(showArchived);
    } catch (err) {
      setError(err.message);
    }
  };

  const extractPersonName = (itemName) => {
    const match = String(itemName || '').match(/\(([^)]+)\)\s*$/);
    return match ? match[1] : null;
  };

  const openAddItemModal = async (checklistId) => {
    setModalChecklistId(checklistId);
    setModalName('');
    setModalCategoryId('');
    setModalPersonId('');
    setModalQuantity(1);
    setModalOpen(true);

    try {
      const [catRes, persRes] = await Promise.all([
        fetch('/api/item-categories'),
        fetch('/api/person')
      ]);
      const catData = await catRes.json();
      const persData = await persRes.json();
      setCategories(Array.isArray(catData) ? catData : []);
      setPersons(Array.isArray(persData) ? persData : []);
    } catch {
      setCategories([]);
      setPersons([]);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalChecklistId(null);
  };

  const submitCustomItem = async (e) => {
    e.preventDefault();
    if (!modalName.trim()) return;
    setModalSaving(true);
    setError(null);

    try {
      const personObj = persons.find((p) => p.id === Number(modalPersonId));
      const res = await fetch(`/api/checklists/${modalChecklistId}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: modalName.trim(),
          quantity: Number(modalQuantity) || 1,
          categoryId: modalCategoryId ? Number(modalCategoryId) : null,
          personName: personObj ? personObj.name : null
        })
      });
      if (!res.ok) throw new Error('Fehler beim Hinzufuegen des Items');
      closeModal();
      await loadData(showArchived);
    } catch (err) {
      setError(err.message);
    } finally {
      setModalSaving(false);
    }
  };

  const buildGroups = (items) => {
    const visibleItems = (items || []).filter((item) => (showCheckedItems ? true : !item.isChecked));
    const grouped = new Map();

    visibleItems.forEach((item) => {
      const categoryName = item.masterItem?.itemCategories?.[0]?.name || item.category || 'Ohne Kategorie';
      const personName = extractPersonName(item.name) || 'Allgemein';

      if (!grouped.has(categoryName)) {
        grouped.set(categoryName, new Map());
      }

      const personGroup = grouped.get(categoryName);
      if (!personGroup.has(personName)) {
        personGroup.set(personName, []);
      }

      personGroup.get(personName).push(item);
    });

    return grouped;
  };

  return (
    <div className="max-w-5xl mx-auto mt-8 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
          >
            Zurueck
          </Link>
          <h1 className="text-2xl font-bold">Checklisten oeffnen</h1>
        </div>
        <Link
          to="/checklists/new"
          className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold"
        >
          Neue Checkliste
        </Link>
      </div>

      <section className="bg-white rounded-xl shadow p-6 dark:bg-darkcard dark:text-darktext">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h2 className="text-lg font-semibold">Vorhandene Checklisten</h2>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-darkmuted">
              <input
                type="checkbox"
                checked={showArchived}
                onChange={(event) => setShowArchived(event.target.checked)}
              />
              Archivierte anzeigen
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-darkmuted">
              <span>Abgehakte anzeigen</span>
              <button
                type="button"
                onClick={() => setShowCheckedItems((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${showCheckedItems ? 'bg-primary-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                aria-pressed={showCheckedItems}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${showCheckedItems ? 'translate-x-6' : 'translate-x-1'}`}
                />
              </button>
            </label>
          </div>
        </div>
        {!showCheckedItems && (
          <div className="mb-4 text-xs text-gray-500 dark:text-darkmuted">
            Abgehakte Items sind aktuell ausgeblendet.
          </div>
        )}

        {loading && <div>Lade Checklisten ...</div>}
        {error && <div className="text-red-500">Fehler: {error}</div>}

        {!loading && !error && (
          <ul className="divide-y dark:divide-gray-700">
            {checklists.map((checklist) => (
              <li key={checklist.id} className="py-4 space-y-3">
                <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="font-semibold">{checklist.name}</div>
                    <div className="text-sm text-gray-600 dark:text-darkmuted">
                      {checklist.days} Tage
                      {checklist.vacationCategory?.name ? ` • ${checklist.vacationCategory.name}` : ''}
                    </div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-darkmuted">
                    Erstellt: {new Date(checklist.createdAt).toLocaleDateString('de-DE')}
                  </div>
                </div>

                {!showArchived && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded bg-primary-500 hover:bg-primary-700 text-white text-sm font-semibold transition-all"
                      onClick={() => openAddItemModal(checklist.id)}
                    >
                      + Item hinzufuegen
                    </button>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-semibold transition-all dark:bg-darkcard dark:text-darktext dark:hover:bg-gray-700"
                      onClick={() => archiveChecklist(checklist.id)}
                    >
                      Archivieren
                    </button>
                  </div>
                )}

                {showArchived && (
                  <div>
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded bg-primary-500 hover:bg-primary-700 text-white text-sm font-semibold transition-all"
                      onClick={() => restoreChecklist(checklist.id)}
                    >
                      Wiederherstellen
                    </button>
                  </div>
                )}

                <div className="space-y-2">
                  {!showCheckedItems && (checklist.items || []).some((item) => item.isChecked) && (
                    <div className="text-xs text-gray-500 dark:text-darkmuted">
                      {(checklist.items || []).filter((item) => item.isChecked).length} abgehakte Items ausgeblendet
                    </div>
                  )}
                  {Array.from(buildGroups(checklist.items).entries()).map(([categoryName, personGroups]) => (
                    <div key={categoryName} className="rounded-lg border p-3 space-y-3 dark:border-gray-700">
                      <div className="font-semibold text-sm">{categoryName}</div>

                      {Array.from(personGroups.entries()).map(([personName, personItems]) => (
                        <div key={`${categoryName}-${personName}`} className="space-y-2">
                          <div className="text-xs font-medium text-gray-500 dark:text-darkmuted">
                            {personName}
                          </div>
                          {personItems.map((item) => (
                            <label
                              key={item.id}
                              className="flex items-center justify-between gap-3 rounded border px-3 py-2 text-sm dark:border-gray-700"
                            >
                              <span className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={item.isChecked}
                                  onChange={(event) => toggleChecklistItem(item.id, event.target.checked)}
                                />
                                <span className={item.isChecked ? 'line-through text-gray-500 dark:text-darkmuted' : ''}>
                                  {item.name}
                                </span>
                              </span>
                              <span className="text-xs text-gray-500 dark:text-darkmuted">Menge: {item.quantity}</span>
                            </label>
                          ))}
                        </div>
                      ))}
                    </div>
                  ))}

                  {Array.from(buildGroups(checklist.items).entries()).length === 0 && (
                    <div className="text-sm text-gray-500 dark:text-darkmuted">Keine sichtbaren Items.</div>
                  )}
                </div>
              </li>
            ))}
            {checklists.length === 0 && (
              <li className="py-4 text-sm text-gray-500 dark:text-darkmuted">Keine Checklisten vorhanden.</li>
            )}
          </ul>
        )}
      </section>

      {/* Modal: Individuelles Item hinzufuegen */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-darkcard rounded-xl shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-4">Individuelles Item hinzufuegen</h3>
            <form onSubmit={submitCustomItem} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  type="text"
                  className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-600"
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Kategorie</label>
                <select
                  className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-600"
                  value={modalCategoryId}
                  onChange={(e) => setModalCategoryId(e.target.value)}
                >
                  <option value="">Ohne Kategorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Person</label>
                <select
                  className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-600"
                  value={modalPersonId}
                  onChange={(e) => setModalPersonId(e.target.value)}
                >
                  <option value="">Allgemein</option>
                  {persons.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Menge</label>
                <input
                  type="number"
                  min="1"
                  className="w-full border rounded px-3 py-2 dark:bg-gray-800 dark:border-gray-600"
                  value={modalQuantity}
                  onChange={(e) => setModalQuantity(e.target.value)}
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold dark:bg-gray-700 dark:text-darktext dark:hover:bg-gray-600"
                  onClick={closeModal}
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  disabled={modalSaving}
                  className="px-4 py-2 rounded bg-primary-500 hover:bg-primary-700 text-white font-semibold disabled:opacity-50"
                >
                  {modalSaving ? 'Speichern ...' : 'Hinzufuegen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
