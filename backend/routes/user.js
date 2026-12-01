const { Router } = require('express');
const { User } = require('../models');
const checkAuth = require('../middlewares/check-auth');

const router = Router();

// inscription : le rôle n'est jamais pris dans le body
router.post('/', async (req, res) => {
  const user = await User.create(req.body, { fields: ['username', 'password'] });
  res.status(201).json(user);
});

router.get('/:id', checkAuth, async (req, res) => {
  if (req.params.id != req.user.id) return res.sendStatus(403);

  const user = await User.findByPk(req.params.id);
  if (!user) return res.sendStatus(404);
  res.json(user);
});

module.exports = router;
