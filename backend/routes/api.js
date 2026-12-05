const { Router } = require('express');
const checkAuth = require('../middlewares/check-auth');
const securityRouter = require('./security');
const userRouter = require('./user');
const recipeRouter = require('./recipe');
const ingredientRouter = require('./ingredient');

const router = Router();

router.use('/security', securityRouter);
router.use('/users', userRouter);
router.use('/recipes', checkAuth, recipeRouter);
router.use('/ingredients', checkAuth, ingredientRouter);

module.exports = router;
