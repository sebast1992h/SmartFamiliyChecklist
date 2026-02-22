import React from 'react';
import { Link } from 'react-router-dom';
import { Plus, Folder, Plane, ClipboardList, Settings2, Users } from 'lucide-react';

export default function Home({ openItems = 5, checklistName = 'Sommerurlaub 2026', configMode = false }) {
  return (
    <div className="flex flex-wrap gap-6 mt-8">
      {/* Neue Checkliste */}
      <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-colors min-w-[260px] max-w-full flex-1 basis-72">
        <Plus className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
        <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Neue Checkliste</h2>
        <p className="text-gray-600 dark:text-darkmuted mb-4">Erstelle eine neue Urlaubs‑Checkliste basierend auf Reisetyp, Dauer und Personen.</p>
        <Link to="/checklists/new">
          <button className="bg-primary-500 hover:bg-primary-700 text-white px-4 py-2 rounded font-semibold transition-all">Erstellen</button>
        </Link>
      </div>
      {/* Checklisten öffnen */}
      <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-colors min-w-[260px] max-w-full flex-1 basis-72">
        <Folder className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
        <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Checklisten öffnen</h2>
        <p className="text-gray-600 dark:text-darkmuted mb-4">Greife auf gespeicherte oder laufende Reisen zu.</p>
        <Link to="/checklists">
          <button className="bg-primary-500 hover:bg-primary-700 text-white px-4 py-2 rounded font-semibold transition-all">Öffnen</button>
        </Link>
      </div>
      {/* Konfigurationskacheln */}
      {configMode && (
        <>
          {/* Urlaubsarten */}
          <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-all animate-fade-in min-w-[260px] max-w-full flex-1 basis-72">
            <Plane className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
            <span className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded font-semibold">Config</span>
            <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Urlaubsarten</h2>
            <p className="text-gray-600 dark:text-darkmuted mb-4">Verwalte und bearbeite die verfügbaren Urlaubsarten.</p>
            <Link to="/vacation-categories">
              <button className="bg-primary-100 hover:bg-primary-200 text-primary-700 px-4 py-2 rounded font-semibold transition-all">Konfigurieren</button>
            </Link>
          </div>
          {/* Master-Checkliste */}
          <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-all animate-fade-in min-w-[260px] max-w-full flex-1 basis-72">
            <ClipboardList className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
            <span className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded font-semibold">Config</span>
            <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Master‑Checkliste</h2>
            <p className="text-gray-600 dark:text-darkmuted mb-4">Bearbeite die globale Master‑Checkliste für alle Reisen.</p>
            <Link to="/master-list">
              <button className="bg-primary-100 hover:bg-primary-200 text-primary-700 px-4 py-2 rounded font-semibold transition-all">Bearbeiten</button>
            </Link>
          </div>
          {/* Items & Regeln */}
          <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-all animate-fade-in min-w-[260px] max-w-full flex-1 basis-72">
            <Settings2 className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
            <span className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded font-semibold">Config</span>
            <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Items & Regeln</h2>
            <p className="text-gray-600 dark:text-darkmuted mb-4">Konfiguriere Items, Kategorien und Zuweisungsregeln.</p>
            <Link to="/settings">
              <button className="bg-primary-100 hover:bg-primary-200 text-primary-700 px-4 py-2 rounded font-semibold transition-all">Bearbeiten</button>
            </Link>
          </div>
          {/* Personen */}
          <div className="bg-gray-200 dark:bg-darkcard rounded-xl shadow-lg shadow-primary-100/40 dark:shadow p-6 pt-12 relative flex flex-col items-start transition-all animate-fade-in min-w-[260px] max-w-full flex-1 basis-72">
            <Users className="absolute top-4 left-4 w-8 h-8 text-primary-500" />
            <span className="absolute top-4 right-4 bg-primary-100 text-primary-700 text-xs px-2 py-0.5 rounded font-semibold">Config</span>
            <h2 className="text-xl font-bold mb-2 mt-2 dark:text-darktext">Personen</h2>
            <p className="text-gray-600 dark:text-darkmuted mb-4">Verwalte und bearbeite die Personen für Checklisten.</p>
            <Link to="/persons">
              <button className="bg-primary-100 hover:bg-primary-200 text-primary-700 px-4 py-2 rounded font-semibold transition-all">Bearbeiten</button>
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
