const { Model, DataTypes } = require('sequelize');
const connection = require('./db');

class ShoppingList extends Model {}

ShoppingList.init(
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        notNull: { msg: 'Le nom de la liste est obligatoire' },
        notEmpty: { msg: 'Le nom de la liste est obligatoire' },
      },
    },
  },
  { sequelize: connection }
);

module.exports = ShoppingList;
