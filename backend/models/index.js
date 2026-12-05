const db = require('./db');
const User = require('./user');
const Recipe = require('./recipe');
const Ingredient = require('./ingredient');
const RecipeIngredient = require('./recipe-ingredient');
const ShoppingList = require('./shopping-list');
const ListItem = require('./list-item');

User.hasMany(Recipe, { foreignKey: 'userId', onDelete: 'CASCADE' });
Recipe.belongsTo(User, { foreignKey: 'userId', as: 'owner', onDelete: 'CASCADE' });

Recipe.belongsToMany(Ingredient, {
  through: RecipeIngredient,
  as: 'ingredients',
  foreignKey: 'recipeId',
  otherKey: 'ingredientId',
});

User.hasMany(ShoppingList, { foreignKey: 'userId', onDelete: 'CASCADE' });
ShoppingList.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

ShoppingList.hasMany(ListItem, { foreignKey: 'shoppingListId', as: 'items', onDelete: 'CASCADE' });
ListItem.belongsTo(Ingredient, {
  foreignKey: { name: 'ingredientId', allowNull: false },
  onDelete: 'CASCADE',
});

module.exports = { db, User, Recipe, Ingredient, RecipeIngredient, ShoppingList, ListItem };
