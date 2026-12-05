const { Router } = require('express');
const { Op } = require('sequelize');
const { Recipe, Ingredient, RecipeIngredient, User } = require('../models');

const router = Router();

// l'auteur et les ingrédients avec leur quantité
const include = [
  { model: User, as: 'owner', attributes: ['id', 'username'] },
  { model: Ingredient, as: 'ingredients', through: { attributes: ['quantity'] } },
];

// mes recettes + les recettes publiques (l'admin voit tout)
router.get('/', async (req, res) => {
  const where = {};
  if (req.user.role !== 'admin') {
    where[Op.or] = [{ isPublic: true }, { userId: req.user.id }];
  }
  if (req.query.mine === 'true') {
    where.userId = req.user.id;
  }
  if (req.query.search) {
    where.title = { [Op.iLike]: '%' + req.query.search + '%' };
  }

  const recipes = await Recipe.findAll({ where, include, order: [['createdAt', 'DESC']] });
  res.json(recipes);
});

router.get('/:id', async (req, res) => {
  const recipe = await Recipe.findByPk(req.params.id, { include });
  if (!recipe) return res.sendStatus(404);
  if (!recipe.isPublic && recipe.userId !== req.user.id && req.user.role !== 'admin') {
    return res.sendStatus(403);
  }
  res.json(recipe);
});

router.post('/', async (req, res) => {
  req.body.userId = req.user.id;
  const recipe = await Recipe.create(req.body, {
    fields: ['title', 'description', 'instructions', 'prepTime', 'isPublic', 'userId'],
  });

  if (req.body.ingredients) {
    for (const item of req.body.ingredients) {
      await RecipeIngredient.create({ recipeId: recipe.id, ingredientId: item.ingredientId, quantity: item.quantity });
    }
  }

  res.status(201).json(await Recipe.findByPk(recipe.id, { include }));
});

router.patch('/:id', async (req, res) => {
  const recipe = await Recipe.findByPk(req.params.id);
  if (!recipe) return res.sendStatus(404);
  if (recipe.userId !== req.user.id && req.user.role !== 'admin') return res.sendStatus(403);

  await recipe.update(req.body, { fields: ['title', 'description', 'instructions', 'prepTime', 'isPublic'] });

  if (req.body.ingredients) {
    // on supprime les anciennes lignes et on remet les nouvelles
    await RecipeIngredient.destroy({ where: { recipeId: recipe.id } });
    for (const item of req.body.ingredients) {
      await RecipeIngredient.create({ recipeId: recipe.id, ingredientId: item.ingredientId, quantity: item.quantity });
    }
  }

  res.json(await Recipe.findByPk(recipe.id, { include }));
});

router.delete('/:id', async (req, res) => {
  const recipe = await Recipe.findByPk(req.params.id);
  if (!recipe) return res.sendStatus(404);
  if (recipe.userId !== req.user.id && req.user.role !== 'admin') return res.sendStatus(403);

  await recipe.destroy();
  res.sendStatus(204);
});

module.exports = router;
