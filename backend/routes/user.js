const { Router } = require('express');
const { User } = require('../models');

const router = Router();

// inscription : le rôle n'est jamais pris dans le body
router.post('/', async (req, res) => {
  const user = await User.create(req.body, { fields: ['username', 'password'] });
  res.status(201).json(user);
});

module.exports = router;
