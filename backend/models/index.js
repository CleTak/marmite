const db = require('./db');
const User = require('./user');
const Recipe = require('./recipe');
const Ingredient = require('./ingredient');
const RecipeIngredient = require('./recipe-ingredient');

User.hasMany(Recipe, { foreignKey: 'userId', onDelete: 'CASCADE' });
Recipe.belongsTo(User, { foreignKey: 'userId', as: 'owner', onDelete: 'CASCADE' });

Recipe.belongsToMany(Ingredient, {
  through: RecipeIngredient,
  as: 'ingredients',
  foreignKey: 'recipeId',
  otherKey: 'ingredientId',
});

module.exports = { db, User, Recipe, Ingredient, RecipeIngredient };
