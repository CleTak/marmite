const { Router } = require('express');
const checkAuth = require('../middlewares/check-auth');
const securityRouter = require('./security');
const userRouter = require('./user');
const recipeRouter = require('./recipe');
const ingredientRouter = require('./ingredient');
const shoppingListRouter = require('./shopping-list');

const router = Router();

router.use('/security', securityRouter);
router.use('/users', userRouter);
router.use('/recipes', checkAuth, recipeRouter);
router.use('/ingredients', checkAuth, ingredientRouter);
router.use('/shopping-lists', checkAuth, shoppingListRouter);

module.exports = router;
