const { Router } = require('express');
const { ShoppingList, ListItem, Ingredient, Recipe } = require('../models');

const router = Router();

// chaque utilisateur ne voit que ses propres listes
router.get('/', async (req, res) => {
  const lists = await ShoppingList.findAll({
    where: { userId: req.user.id },
    include: [{ model: ListItem, as: 'items', attributes: ['id', 'checked'] }],
    order: [['createdAt', 'DESC']],
  });
  res.json(lists);
});

router.post('/', async (req, res) => {
  req.body.userId = req.user.id;
  const list = await ShoppingList.create(req.body, { fields: ['name', 'userId'] });
  res.status(201).json(list);
});

router.get('/:id', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id, {
    include: [{ model: ListItem, as: 'items', include: [Ingredient] }],
    order: [[{ model: ListItem, as: 'items' }, 'id', 'ASC']],
  });
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);
  res.json(list);
});

router.patch('/:id', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  await list.update(req.body, { fields: ['name'] });
  res.json(list);
});

router.delete('/:id', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  await list.destroy();
  res.sendStatus(204);
});

// les articles d'une liste
router.post('/:id/items', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  req.body.shoppingListId = list.id;
  const item = await ListItem.create(req.body, { fields: ['ingredientId', 'quantity', 'shoppingListId'] });
  res.status(201).json(await ListItem.findByPk(item.id, { include: [Ingredient] }));
});

router.patch('/:id/items/:itemId', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  const item = await ListItem.findOne({ where: { id: req.params.itemId, shoppingListId: list.id } });
  if (!item) return res.sendStatus(404);
  await item.update(req.body, { fields: ['quantity', 'checked'] });
  res.json(item);
});

router.delete('/:id/items/:itemId', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  const nbDeleted = await ListItem.destroy({ where: { id: req.params.itemId, shoppingListId: list.id } });
  if (!nbDeleted) return res.sendStatus(404);
  res.sendStatus(204);
});

// ajoute tous les ingredients d'une recette dans la liste
router.post('/:id/recipes/:recipeId', async (req, res) => {
  const list = await ShoppingList.findByPk(req.params.id);
  if (!list) return res.sendStatus(404);
  if (list.userId !== req.user.id) return res.sendStatus(403);

  const recipe = await Recipe.findByPk(req.params.recipeId, {
    include: [{ model: Ingredient, as: 'ingredients' }],
  });
  if (!recipe) return res.sendStatus(404);
  if (!recipe.isPublic && recipe.userId !== req.user.id && req.user.role !== 'admin') {
    return res.sendStatus(403);
  }

  const items = [];
  for (const ingredient of recipe.ingredients) {
    const item = await ListItem.create({
      shoppingListId: list.id,
      ingredientId: ingredient.id,
      quantity: ingredient.RecipeIngredient.quantity,
    });
    items.push(item);
  }
  res.status(201).json(items);
});

module.exports = router;
