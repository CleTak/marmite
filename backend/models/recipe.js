const { Model, DataTypes } = require('sequelize');
const connection = require('./db');

class Recipe extends Model {}

Recipe.init(
  {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Le titre est obligatoire' },
        notEmpty: { msg: 'Le titre est obligatoire' },
      },
    },
    description: DataTypes.TEXT,
    instructions: DataTypes.TEXT,
    prepTime: {
      type: DataTypes.INTEGER,
      validate: {
        min: { args: [0], msg: 'Le temps de préparation doit être positif' },
      },
    },
    isPublic: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  { sequelize: connection }
);

module.exports = Recipe;
