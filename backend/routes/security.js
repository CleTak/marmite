const { Router } = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const router = Router();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ errors: ['Email ou mot de passe incorrect'] });
  }

  const token = jwt.sign(
    { username: user.username, userId: user.id },
    process.env.JWT_SECRET,
    { subject: user.id, expiresIn: '1d' }
  );
  res.json({ token });
});

module.exports = router;
