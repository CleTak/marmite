// à utiliser après checkAuth
module.exports = function checkAdmin(req, res, next) {
  if (req.user.role !== 'admin') return res.sendStatus(403);
  next();
};
