const jwt = require('jsonwebtoken');
const { User } = require('../models');

module.exports = async function checkAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.sendStatus(401);

  const [type, token] = header.split(' ');
  if (type !== 'Bearer') return res.sendStatus(401);

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.sendStatus(401);
  }

  const user = await User.findByPk(payload.sub);
  if (!user) return res.sendStatus(401);

  req.user = user;
  next();
};
