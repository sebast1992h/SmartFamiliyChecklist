
// Export a function to register CRUD routes on an existing Express app and Prisma client
export function registerCrudRoutes(app, prisma) {
  function createCrudRoutes(modelName) {
    const model = prisma[modelName];
    const base = `/api/${modelName.toLowerCase()}`;

    // Alle Einträge
    app.get(base, async (req, res) => {
      try {
        const data = await model.findMany();
        res.json(data);
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    // Einzelner Eintrag
    app.get(`${base}/:id`, async (req, res) => {
      try {
        const data = await model.findUnique({ where: { id: Number(req.params.id) } });
        if (!data) return res.status(404).json({ error: 'Not found' });
        res.json(data);
      } catch (e) { res.status(500).json({ error: e.message }); }
    });

    // Erstellen
    app.post(base, async (req, res) => {
      try {
        const data = await model.create({ data: req.body });
        res.status(201).json(data);
      } catch (e) { res.status(400).json({ error: e.message }); }
    });

    // Aktualisieren
    app.put(`${base}/:id`, async (req, res) => {
      try {
        const data = await model.update({ where: { id: Number(req.params.id) }, data: req.body });
        res.json(data);
      } catch (e) { res.status(400).json({ error: e.message }); }
    });

    // Löschen
    app.delete(`${base}/:id`, async (req, res) => {
      try {
        await model.delete({ where: { id: Number(req.params.id) } });
        res.status(204).end();
      } catch (e) { res.status(400).json({ error: e.message }); }
    });
  }

  // --- CRUD-Routen für alle Modelle ---
  ['item','vacationtype','person','rule','vacation','vacationtyperule']
    .forEach(createCrudRoutes);
}
