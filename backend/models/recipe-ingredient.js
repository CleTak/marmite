const { Model, DataTypes } = require('sequelize');
const connection = require('./db');

// table de liaison recette <-> ingrédient, avec la quantité
class RecipeIngredient extends Model {}

RecipeIngredient.init(
  {
    quantity: DataTypes.STRING,
  },
  { sequelize: connection }
);

module.exports = RecipeIngredient;
