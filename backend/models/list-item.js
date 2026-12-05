const { Model, DataTypes } = require('sequelize');
const connection = require('./db');

class ListItem extends Model {}

ListItem.init(
  {
    quantity: DataTypes.STRING,
    checked: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  { sequelize: connection }
);

module.exports = ListItem;
