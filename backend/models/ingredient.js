const { Model, DataTypes } = require('sequelize');
const connection = require('./db');

class Ingredient extends Model {}

Ingredient.init(
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'Cet ingrédient existe déjà' },
      validate: {
        notNull: { msg: 'Le nom est obligatoire' },
        notEmpty: { msg: 'Le nom est obligatoire' },
      },
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'Autre',
    },
  },
  { sequelize: connection }
);

module.exports = Ingredient;
