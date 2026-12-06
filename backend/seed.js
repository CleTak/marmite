const { db, User, Ingredient, Recipe, RecipeIngredient } = require('./models');

const INGREDIENTS = [
  ['Farine', 'Épicerie'],
  ['Sucre', 'Épicerie'],
  ['Sel', 'Épicerie'],
  ['Pâtes', 'Épicerie'],
  ['Riz', 'Épicerie'],
  ["Huile d'olive", 'Épicerie'],
  ['Oeufs', 'Frais'],
  ['Lait', 'Frais'],
  ['Beurre', 'Frais'],
  ['Crème fraîche', 'Frais'],
  ['Parmesan', 'Frais'],
  ['Lardons', 'Viande et poisson'],
  ['Poulet', 'Viande et poisson'],
  ['Tomates', 'Fruits et légumes'],
  ['Oignon', 'Fruits et légumes'],
  ['Ail', 'Fruits et légumes'],
  ['Courgette', 'Fruits et légumes'],
  ['Citron', 'Fruits et légumes'],
];

async function seed() {
  await db.sync();

  await User.findOrCreate({
    where: { username: 'admin@marmite.fr' },
    defaults: { password: 'admin123', role: 'admin' },
  });
  const [user] = await User.findOrCreate({
    where: { username: 'alice@marmite.fr' },
    defaults: { password: 'alice123' },
  });
  await User.findOrCreate({
    where: { username: 'bob@marmite.fr' },
    defaults: { password: 'bob123' },
  });

  for (const [name, category] of INGREDIENTS) {
    await Ingredient.findOrCreate({ where: { name }, defaults: { category } });
  }

  // on ne recrée pas les recettes si le seed a déjà été lancé
  if ((await Recipe.count({ where: { userId: user.id } })) > 0) return;

  const crepes = await Recipe.create({
    title: 'Crêpes',
    description: 'La pâte à crêpes de base, pour une dizaine de crêpes.',
    instructions: 'Mélanger la farine et le sucre.\nAjouter les oeufs puis le lait petit à petit.\nLaisser reposer 1h puis cuire dans une poêle chaude.',
    prepTime: 20,
    isPublic: true,
    userId: user.id,
  });
  const carbo = await Recipe.create({
    title: 'Pâtes carbonara',
    description: 'Version rapide du soir.',
    instructions: 'Cuire les pâtes.\nFaire revenir les lardons.\nMélanger les jaunes avec le parmesan, puis tout mélanger hors du feu.',
    prepTime: 15,
    isPublic: false,
    userId: user.id,
  });

  const lines = [
    [crepes, 'Farine', '250 g'],
    [crepes, 'Sucre', '2 c. à soupe'],
    [crepes, 'Oeufs', '4'],
    [crepes, 'Lait', '50 cl'],
    [carbo, 'Pâtes', '200 g'],
    [carbo, 'Lardons', '150 g'],
    [carbo, 'Oeufs', '2'],
    [carbo, 'Parmesan', '50 g'],
  ];
  for (const [recipe, name, quantity] of lines) {
    const ingredient = await Ingredient.findOne({ where: { name } });
    await RecipeIngredient.create({ recipeId: recipe.id, ingredientId: ingredient.id, quantity });
  }
}

seed()
  .then(() => console.log('Seed done'))
  .catch((err) => console.error(err))
  .finally(() => db.close());
