# Smart Holiday Checklist

Eine webbasierte Anwendung zur Planung und Verwaltung von Urlaubs-Checklisten mit:
- Personenverwaltung
- Urlaubsarten
- Master-Checkliste
- Kategorien und Regeln
- Automatischer Item-Generierung pro Person
- Archivierung/Wiederherstellung von Checklisten

Stack:
- Frontend: React + Vite + Tailwind
- Backend: Node.js + Express + Prisma
- Datenbank: PostgreSQL
- Deployment: Docker Compose

---

## 1) Voraussetzungen

- Docker Desktop (inkl. Docker Compose)
- Optional für lokale Entwicklung ohne Docker:
  - Node.js 20+
  - npm

---

## 2) Projektstruktur

```text
SmartHolidayChecklist/
  docker-compose.yml
  backend/
    prisma/
      schema.prisma
    src/
      index.js
      api-crud.js
  frontend/
    src/
      App.jsx
      pages/
  postgres-data/
```

---

## 3) Deployment (empfohlen, mit Docker)

Im Projektordner ausführen:

```bash
docker compose build
docker compose up -d
```

Services und Ports (laut aktueller `docker-compose.yml`):
- Frontend: http://localhost:8090
- Backend API: http://localhost:5050
- PostgreSQL: localhost:5431

Container-Status prüfen:

```bash
docker compose ps
```

Logs anzeigen:

```bash
docker compose logs -f frontend
docker compose logs -f backend
docker compose logs -f db
```

Stoppen:

```bash
docker compose down
```

Stoppen inkl. Volumes (löscht DB-Daten):

```bash
docker compose down -v
```

---

## 4) Datenbank & Prisma

Schema liegt in `backend/prisma/schema.prisma`.

Wichtige Modelle:
- `Checklist`, `ChecklistItem`
- `MasterItem`, `ItemCategory`
- `VacationCategory`
- `Person`
- `MasterItem` ↔ `Person` ist eine Many-to-Many-Zuordnung

Bei Schema-Änderungen DB synchronisieren:

```bash
docker compose exec backend npx prisma db push
```

Prisma Client neu generieren:

```bash
docker compose exec backend npx prisma generate
```

---

## 5) Lokale Entwicklung (ohne Docker, optional)

### Backend

```bash
cd backend
npm install
npm run dev
```

Benötigt eine erreichbare PostgreSQL-DB und gültige `DATABASE_URL`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Standardmäßig läuft Vite lokal auf Port `3000`.

---

## 6) Benutzung der Anwendung

### 6.1 Startseite

Auf `http://localhost:8090` stehen die Hauptaktionen:
- **Neue Checkliste**
- **Checklisten öffnen**
- Konfigurationsbereiche (im Konfigurationsmodus):
  - Urlaubsarten
  - Master-Checkliste
  - Items & Regeln
  - Personen

### 6.2 Personen anlegen

Pfad: `/persons`
- Personen mit Name und Rolle anlegen
- Diese Personen können später Items zugeordnet werden

### 6.3 Urlaubsarten pflegen

Pfad: `/vacation-categories`
- Urlaubsarten erstellen/bearbeiten/löschen

### 6.4 Kategorien & Regeln

Pfad: `/settings`
- Item-Kategorien pflegen
- Master-Items pflegen
- Für Master-Items zuordnen:
  - Kategorien
  - Urlaubsarten
  - Personen (optional)

### 6.5 Master-Checkliste

Pfad: `/master-list`
- Globale Master-Items pflegen
- Personen-Zuordnung für Items setzen (Mehrfachzuordnung möglich)

### 6.6 Neue Checkliste erstellen

Pfad: `/checklists/new`
- Name, Reisedauer, Urlaubsart wählen
- Beim Erstellen werden Items automatisch generiert:
  - Ohne Personen-Zuordnung: Item erscheint **einmal**
  - Mit Personen-Zuordnung: Item erscheint **pro Person** als separater Eintrag

### 6.7 Checkliste öffnen & bearbeiten

Pfad: `/checklists`
- Checklistenliste anzeigen
- Items abhaken (Checkbox)
- Standard: abgehakte Items sind ausgeblendet
- Schalter: „Abgehakte anzeigen“
- Manuelle Archivierung je Checkliste über **Archivieren**
- In Archiv-Ansicht über **Wiederherstellen** zurückholen

### 6.8 Visualisierung in der Checkliste

In der Detailansicht pro Checkliste werden Items gruppiert nach:
1. **Kategorie**
2. **Unterkategorie Person** (wenn Item mehreren Personen zugeordnet ist)

Nicht-personenbezogene Items erscheinen in einer allgemeinen Unterkategorie.

---

## 7) API-Übersicht (Auszug)

Backend-Basis: `http://localhost:5050`

- `GET /api/person`
- `POST /api/person`
- `GET /api/vacation-categories`
- `POST /api/vacation-categories`
- `PUT /api/vacation-categories/:id`
- `DELETE /api/vacation-categories/:id`
- `GET /api/item-categories`
- `POST /api/item-categories`
- `PUT /api/item-categories/:id`
- `DELETE /api/item-categories/:id`
- `GET /api/master-items`
- `POST /api/master-items`
- `PUT /api/master-items/:id`
- `DELETE /api/master-items/:id`
- `GET /api/checklists?archived=true|false`
- `POST /api/checklists`
- `GET /api/checklists/:id`
- `PUT /api/checklists/:id/archive`
- `PUT /api/checklistitem/:id`

---

## 8) Troubleshooting

### Weiße Seite im Frontend
- Browsercache leeren / Hard Reload
- Prüfen, ob Container laufen: `docker compose ps`
- Frontend neu bauen:

```bash
docker compose build frontend
docker compose up -d frontend
```

### Änderungen im Backend greifen nicht

```bash
docker compose build backend
docker compose up -d backend
```

### Prisma-Schema passt nicht zur DB

```bash
docker compose exec backend npx prisma db push
```

### Port bereits belegt
- In `docker-compose.yml` Ports ändern und erneut starten.

---

## 9) Backup & Restore (einfach)

Die PostgreSQL-Daten liegen lokal in `postgres-data/`.
Für ein einfaches Dateibackup dieses Verzeichnis sichern.

---

## 10) Nützliche Befehle

Alles neu bauen & starten:

```bash
docker compose build
docker compose up -d
```

Nur Frontend aktualisieren:

```bash
docker compose build frontend
docker compose up -d frontend
```

Nur Backend aktualisieren:

```bash
docker compose build backend
docker compose up -d backend
```

---

## 11) Lizenz

Derzeit keine Lizenzdatei hinterlegt.
