const { Model, DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const connection = require('./db');

class User extends Model {
  // on ne renvoie jamais le hash du mot de passe au client
  toJSON() {
    const values = { ...this.get() };
    delete values.password;
    return values;
  }
}

User.init(
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: { msg: 'Cet email est déjà utilisé' },
      validate: {
        isEmail: { msg: 'Email invalide' },
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: { args: [6, 100], msg: 'Le mot de passe doit faire au moins 6 caractères' },
      },
    },
    role: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'user',
      validate: {
        isIn: { args: [['user', 'admin']], msg: 'Rôle inconnu' },
      },
    },
  },
  { sequelize: connection }
);

async function hashPassword(user) {
  user.password = await bcrypt.hash(user.password, await bcrypt.genSalt());
}

User.addHook('beforeCreate', hashPassword);
User.addHook('beforeUpdate', async (user) => {
  if (user.changed('password')) {
    await hashPassword(user);
  }
});

module.exports = User;
