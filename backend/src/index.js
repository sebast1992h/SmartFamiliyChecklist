
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { registerCrudRoutes } from './api-crud.js';

dotenv.config();
const prisma = new PrismaClient();
const app = express();

app.use(cors());
app.use(express.json());

// Register generic CRUD API routes for all models
registerCrudRoutes(app, prisma);

// Vacation Categories
app.get('/api/vacation-categories', async (req, res) => {
  try {
    const categories = await prisma.vacationCategory.findMany();
    res.json(categories);
  } catch (e) {
    console.error('GET /api/vacation-categories failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Urlaubsarten' });
  }
});

app.post('/api/vacation-categories', async (req, res) => {
  try {
    const data = await prisma.vacationCategory.create({
      data: {
        name: req.body.name,
        icon: req.body.icon || null
      }
    });
    res.status(201).json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/vacation-categories/:id', async (req, res) => {
  try {
    const data = await prisma.vacationCategory.update({
      where: { id: Number(req.params.id) },
      data: {
        name: req.body.name,
        icon: req.body.icon || null
      }
    });
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/vacation-categories/:id/assignments', async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    if (!Number.isFinite(categoryId)) {
      return res.status(400).json({ error: 'Ungueltige Urlaubsart-ID' });
    }

    const category = await prisma.vacationCategory.findUnique({
      where: { id: categoryId }
    });
    if (!category) {
      return res.status(404).json({ error: 'Urlaubsart nicht gefunden' });
    }

    const items = await prisma.masterItem.findMany({
      include: {
        vacationCategories: {
          select: { id: true }
        },
        itemCategories: true,
        persons: true
      },
      orderBy: {
        name: 'asc'
      }
    });

    const mappedItems = items.map((item) => ({
      id: item.id,
      name: item.name,
      factor: item.factor,
      isPerDay: item.isPerDay,
      itemCategories: item.itemCategories,
      persons: item.persons,
      isAssigned: item.vacationCategories.some((vacationCategory) => vacationCategory.id === categoryId)
    }));

    res.json({ category, items: mappedItems });
  } catch (e) {
    console.error('GET /api/vacation-categories/:id/assignments failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Item-Zuordnung' });
  }
});

app.post('/api/vacation-categories/:id/assign-items', async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    if (!Number.isFinite(categoryId)) {
      return res.status(400).json({ error: 'Ungueltige Urlaubsart-ID' });
    }

    const itemIds = Array.isArray(req.body.itemIds)
      ? req.body.itemIds.map((id) => Number(id)).filter((id) => Number.isFinite(id))
      : [];

    if (itemIds.length === 0) {
      return res.status(400).json({ error: 'Keine gueltigen Item-IDs uebergeben' });
    }

    const category = await prisma.vacationCategory.findUnique({
      where: { id: categoryId }
    });
    if (!category) {
      return res.status(404).json({ error: 'Urlaubsart nicht gefunden' });
    }

    const result = await prisma.$transaction(async (tx) => {
      let newlyAssignedCount = 0;

      for (const itemId of itemIds) {
        const existing = await tx.masterItem.findUnique({
          where: { id: itemId },
          include: {
            vacationCategories: {
              where: { id: categoryId },
              select: { id: true }
            }
          }
        });

        if (!existing) continue;
        if (existing.vacationCategories.length > 0) continue;

        await tx.masterItem.update({
          where: { id: itemId },
          data: {
            vacationCategories: {
              connect: { id: categoryId }
            }
          }
        });

        newlyAssignedCount += 1;
      }

      const assignedItemsCount = await tx.masterItem.count({
        where: {
          vacationCategories: {
            some: { id: categoryId }
          }
        }
      });

      return {
        newlyAssignedCount,
        requestedCount: itemIds.length,
        assignedItemsCount
      };
    });

    res.json(result);
  } catch (e) {
    console.error('POST /api/vacation-categories/:id/assign-items failed:', e);
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/vacation-categories/:id/delete-impact', async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    if (!Number.isFinite(categoryId)) {
      return res.status(400).json({ error: 'Ungueltige Urlaubsart-ID' });
    }

    const category = await prisma.vacationCategory.findUnique({
      where: { id: categoryId }
    });
    if (!category) {
      return res.status(404).json({ error: 'Urlaubsart nicht gefunden' });
    }

    const [assignedItemsCount, linkedChecklistsCount] = await Promise.all([
      prisma.masterItem.count({
        where: {
          vacationCategories: {
            some: { id: categoryId }
          }
        }
      }),
      prisma.checklist.count({
        where: { vacationCategoryId: categoryId }
      })
    ]);

    res.json({
      categoryId,
      categoryName: category.name,
      assignedItemsCount,
      linkedChecklistsCount
    });
  } catch (e) {
    console.error('GET /api/vacation-categories/:id/delete-impact failed:', e);
    res.status(500).json({ error: 'Fehler beim Ermitteln der Loesch-Auswirkungen' });
  }
});

app.delete('/api/vacation-categories/:id', async (req, res) => {
  try {
    const categoryId = Number(req.params.id);
    if (!Number.isFinite(categoryId)) {
      return res.status(400).json({ error: 'Ungueltige Urlaubsart-ID' });
    }

    const category = await prisma.vacationCategory.findUnique({
      where: { id: categoryId }
    });
    if (!category) {
      return res.status(404).json({ error: 'Urlaubsart nicht gefunden' });
    }

    const [assignedItemsCount, linkedChecklistsCount] = await Promise.all([
      prisma.masterItem.count({
        where: {
          vacationCategories: {
            some: { id: categoryId }
          }
        }
      }),
      prisma.checklist.count({
        where: { vacationCategoryId: categoryId }
      })
    ]);

    const forceDelete = String(req.query.force || '').toLowerCase() === 'true';
    if (!forceDelete) {
      return res.status(409).json({
        error: 'Loeschung erfordert Bestaetigung',
        assignedItemsCount,
        linkedChecklistsCount
      });
    }

    await prisma.$transaction(async (tx) => {
      const linkedItems = await tx.masterItem.findMany({
        where: {
          vacationCategories: {
            some: { id: categoryId }
          }
        },
        select: { id: true }
      });

      for (const item of linkedItems) {
        await tx.masterItem.update({
          where: { id: item.id },
          data: {
            vacationCategories: {
              disconnect: { id: categoryId }
            }
          }
        });
      }

      await tx.checklist.updateMany({
        where: { vacationCategoryId: categoryId },
        data: { vacationCategoryId: null }
      });

      await tx.vacationCategory.delete({ where: { id: categoryId } });
    });

    res.status(204).end();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Item Categories
app.get('/api/item-categories', async (req, res) => {
  try {
    const categories = await prisma.itemCategory.findMany();
    res.json(categories);
  } catch (e) {
    console.error('GET /api/item-categories failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Kategorien' });
  }
});

app.post('/api/item-categories', async (req, res) => {
  try {
    const data = await prisma.itemCategory.create({
      data: {
        name: req.body.name,
        color: req.body.color || null
      }
    });
    res.status(201).json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/item-categories/:id', async (req, res) => {
  try {
    const data = await prisma.itemCategory.update({
      where: { id: Number(req.params.id) },
      data: {
        name: req.body.name,
        color: req.body.color || null
      }
    });
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/item-categories/:id', async (req, res) => {
  try {
    await prisma.itemCategory.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Master Items
app.get('/api/master-items', async (req, res) => {
  try {
    const items = await prisma.masterItem.findMany({
      include: {
        vacationCategories: true,
        itemCategories: true,
        persons: true
      }
    });
    res.json(items);
  } catch (e) {
    console.error('GET /api/master-items failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Master-Items' });
  }
});

app.post('/api/master-items', async (req, res) => {
  try {
    const data = await prisma.masterItem.create({
      data: {
        name: req.body.name,
        factor: typeof req.body.factor === 'number' ? req.body.factor : Number(req.body.factor || 1),
        isPerDay: Boolean(req.body.isPerDay),
        itemCategories: {
          connect: (req.body.itemCategoryIds || []).map((id) => ({ id: Number(id) }))
        },
        vacationCategories: {
          connect: (req.body.vacationCategoryIds || []).map((id) => ({ id: Number(id) }))
        },
        persons: {
          connect: (req.body.personIds || []).map((id) => ({ id: Number(id) }))
        }
      },
      include: {
        vacationCategories: true,
        itemCategories: true,
        persons: true
      }
    });

    // Add to all active (non-archived) checklists if requested
    if (req.body.addToActiveChecklists) {
      const activeChecklists = await prisma.checklist.findMany({
        where: { isArchived: false }
      });
      const personIds = req.body.personIds || [];
      let assignedPersons = [];
      if (personIds.length > 0) {
        assignedPersons = await prisma.person.findMany({
          where: { id: { in: personIds.map(Number) } }
        });
      }

      for (const checklist of activeChecklists) {
        const quantity = Math.max(1, Math.round((data.isPerDay ? checklist.days : 1) * data.factor));
        const categoryName = data.itemCategories?.[0]?.name || null;

        if (assignedPersons.length === 0) {
          await prisma.checklistItem.create({
            data: {
              checklistId: checklist.id,
              masterItemId: data.id,
              name: data.name,
              quantity,
              isChecked: false,
              category: categoryName
            }
          });
        } else {
          for (const person of assignedPersons) {
            await prisma.checklistItem.create({
              data: {
                checklistId: checklist.id,
                masterItemId: data.id,
                name: `${data.name} (${person.name})`,
                quantity,
                isChecked: false,
                category: categoryName
              }
            });
          }
        }
      }
    }

    res.status(201).json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/master-items/:id', async (req, res) => {
  try {
    const data = await prisma.masterItem.update({
      where: { id: Number(req.params.id) },
      data: {
        name: req.body.name,
        factor: typeof req.body.factor === 'number' ? req.body.factor : Number(req.body.factor || 1),
        isPerDay: Boolean(req.body.isPerDay),
        itemCategories: {
          set: (req.body.itemCategoryIds || []).map((id) => ({ id: Number(id) }))
        },
        vacationCategories: {
          set: (req.body.vacationCategoryIds || []).map((id) => ({ id: Number(id) }))
        },
        persons: {
          set: (req.body.personIds || []).map((id) => ({ id: Number(id) }))
        }
      },
      include: {
        vacationCategories: true,
        itemCategories: true,
        persons: true
      }
    });
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete('/api/master-items/:id', async (req, res) => {
  try {
    await prisma.masterItem.delete({ where: { id: Number(req.params.id) } });
    res.status(204).end();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Checklists
app.get('/api/checklists', async (req, res) => {
  try {
    const archived = req.query.archived === 'true';
    const checklists = await prisma.checklist.findMany({
      where: { isArchived: archived },
      include: {
        vacationCategory: true,
        items: {
          include: {
            masterItem: {
              include: {
                itemCategories: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(checklists);
  } catch (e) {
    console.error('GET /api/checklists failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Checklisten' });
  }
});

app.post('/api/checklists', async (req, res) => {
  try {
    const days = Number(req.body.days || 1);
    const vacationCategoryId = req.body.vacationCategoryId ? Number(req.body.vacationCategoryId) : null;

    if (!req.body.name || !String(req.body.name).trim()) {
      return res.status(400).json({ error: 'Name ist erforderlich' });
    }

    if (!Number.isFinite(days) || days < 1) {
      return res.status(400).json({ error: 'Tage muessen groesser als 0 sein' });
    }

    const data = await prisma.$transaction(async (tx) => {
      const masterItems = await tx.masterItem.findMany({
        where: vacationCategoryId
          ? {
              OR: [
                { vacationCategories: { some: { id: vacationCategoryId } } },
                { vacationCategories: { none: {} } }
              ]
            }
          : {},
        include: {
          persons: true
        }
      });

      const selectedPersonIds = (req.body.selectedPersonIds || []).map(Number);
      const hasPersonFilter = selectedPersonIds.length > 0;

      const checklistItems = masterItems.flatMap((item) => {
        const quantity = Math.max(1, Math.round((item.isPerDay ? days : 1) * item.factor));
        if (!item.persons || item.persons.length === 0) {
          return [{
            name: item.name,
            quantity,
            isChecked: false,
            masterItemId: item.id
          }];
        }

        const relevantPersons = hasPersonFilter
          ? item.persons.filter((p) => selectedPersonIds.includes(p.id))
          : item.persons;

        if (relevantPersons.length === 0) return [];

        return relevantPersons.map((person) => ({
          name: `${item.name} (${person.name})`,
          quantity,
          isChecked: false,
          masterItemId: item.id
        }));
      });

      return tx.checklist.create({
        data: {
          name: String(req.body.name).trim(),
          days,
          vacationCategoryId,
          isArchived: Boolean(req.body.isArchived),
          items: {
            create: checklistItems
          }
        },
        include: {
          vacationCategory: true,
          items: true
        }
      });
    });

    res.status(201).json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/checklists/:id', async (req, res) => {
  try {
    const checklist = await prisma.checklist.findUnique({
      where: { id: Number(req.params.id) },
      include: {
        vacationCategory: true,
        items: {
          include: {
            masterItem: {
              include: {
                itemCategories: true
              }
            }
          }
        }
      }
    });
    if (!checklist) return res.status(404).json({ error: 'Not found' });
    res.json(checklist);
  } catch (e) {
    console.error('GET /api/checklists/:id failed:', e);
    res.status(500).json({ error: 'Fehler beim Laden der Checkliste' });
  }
});

app.put('/api/checklists/:id/archive', async (req, res) => {
  try {
    const data = await prisma.checklist.update({
      where: { id: Number(req.params.id) },
      data: {
        isArchived: Boolean(req.body.isArchived)
      }
    });
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put('/api/checklistitem/:id', async (req, res) => {
  try {
    const data = await prisma.checklistItem.update({
      where: { id: Number(req.params.id) },
      data: {
        isChecked: Boolean(req.body.isChecked)
      }
    });
    res.json(data);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// Add custom item to an existing checklist
app.post('/api/checklists/:id/items', async (req, res) => {
  try {
    const checklistId = Number(req.params.id);
    const { name, quantity, categoryId, personName } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Name ist erforderlich' });
    }

    const checklist = await prisma.checklist.findUnique({ where: { id: checklistId } });
    if (!checklist) return res.status(404).json({ error: 'Checkliste nicht gefunden' });

    const itemName = personName ? `${String(name).trim()} (${personName})` : String(name).trim();

    let categoryName = null;
    if (categoryId) {
      const cat = await prisma.itemCategory.findUnique({ where: { id: Number(categoryId) } });
      if (cat) categoryName = cat.name;
    }

    const item = await prisma.checklistItem.create({
      data: {
        checklistId,
        name: itemName,
        quantity: Math.max(1, Number(quantity) || 1),
        isChecked: false,
        masterItemId: null,
        category: categoryName
      },
      include: {
        masterItem: {
          include: { itemCategories: true }
        }
      }
    });

    res.status(201).json(item);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


app.listen(5000, () => {
  console.log('Backend listening on port 5000');
});
