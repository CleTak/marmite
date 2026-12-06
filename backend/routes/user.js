const { Router } = require('express');
const { User } = require('../models');
const checkAuth = require('../middlewares/check-auth');
const checkAdmin = require('../middlewares/check-admin');

const router = Router();

// liste de tous les utilisateurs : admin seulement
router.get('/', checkAuth, checkAdmin, async (req, res) => {
  const users = await User.findAll({ order: [['createdAt', 'ASC']] });
  res.json(users);
});

// inscription : le rôle n'est jamais pris dans le body
router.post('/', async (req, res) => {
  const user = await User.create(req.body, { fields: ['username', 'password'] });
  res.status(201).json(user);
});

router.get('/:id', checkAuth, async (req, res) => {
  if (req.params.id != req.user.id && req.user.role !== 'admin') return res.sendStatus(403);

  const user = await User.findByPk(req.params.id);
  if (!user) return res.sendStatus(404);
  res.json(user);
});

router.patch('/:id', checkAuth, async (req, res) => {
  if (req.params.id != req.user.id && req.user.role !== 'admin') return res.sendStatus(403);

  const user = await User.findByPk(req.params.id);
  if (!user) return res.sendStatus(404);

  // seul l'admin peut changer le rôle
  let fields = ['username', 'password'];
  if (req.user.role === 'admin') {
    fields = ['username', 'password', 'role'];
  }
  await user.update(req.body, { fields });
  res.json(user);
});

router.delete('/:id', checkAuth, checkAdmin, async (req, res) => {
  if (req.params.id == req.user.id) {
    return res.status(400).json({ errors: ['Tu ne peux pas supprimer ton propre compte'] });
  }
  const nbDeleted = await User.destroy({ where: { id: req.params.id } });
  if (!nbDeleted) return res.sendStatus(404);
  res.sendStatus(204);
});

module.exports = router;
