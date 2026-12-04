const { Router } = require('express');
const { Ingredient } = require('../models');
const checkAdmin = require('../middlewares/check-admin');

const router = Router();

router.get('/', async (req, res) => {
  const ingredients = await Ingredient.findAll({ order: [['name', 'ASC']] });
  res.json(ingredients);
});

// tout le monde peut ajouter un ingrédient
router.post('/', async (req, res) => {
  const ingredient = await Ingredient.create(req.body, { fields: ['name', 'category'] });
  res.status(201).json(ingredient);
});

// seul l'admin peut modifier ou supprimer
router.patch('/:id', checkAdmin, async (req, res) => {
  const ingredient = await Ingredient.findByPk(req.params.id);
  if (!ingredient) return res.sendStatus(404);
  await ingredient.update(req.body, { fields: ['name', 'category'] });
  res.json(ingredient);
});

router.delete('/:id', checkAdmin, async (req, res) => {
  const nbDeleted = await Ingredient.destroy({ where: { id: req.params.id } });
  if (!nbDeleted) return res.sendStatus(404);
  res.sendStatus(204);
});

module.exports = router;
