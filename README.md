# Marmite

Projet BIC2 - Thème 2 : recettes et listes de courses.

Chaque utilisateur a ses recettes (privées ou partagées avec tout le monde) et ses listes de courses.
L'admin peut gérer les utilisateurs, le catalogue d'ingrédients et voit toutes les recettes.

Back : Node.js / Express / Sequelize / PostgreSQL (JWT + bcrypt pour la connexion)
Front : React avec Vite

## Lancer le projet

### Avec Docker

Il faut avoir Docker Desktop d'ouvert. A la racine du projet :

```bash
docker compose up -d
```

La première fois c'est un peu long (les conteneurs font `npm install`).
Quand `docker compose logs backend` affiche `Server listening on port 3000`, il faut créer les tables et les données de test :

```bash
docker compose exec backend npm run migrate
docker compose exec backend npm run seed
```

Ensuite le site est sur http://localhost:5173 (l'API est sur http://localhost:3000/api).

### Sans Docker

Il faut Node.js (22 ou +) et PostgreSQL avec une base `marmite`.

```bash
cd backend
cp .env.example .env
npm install
npm run migrate
npm run seed
npm run dev
```

Il faut peut-être changer `DATABASE_URL` dans le `.env` selon votre postgres.

Puis dans un autre terminal :

```bash
cd frontend
npm install
npm run dev
```

## Comptes de test

Ils sont créés par `npm run seed` :

- admin@marmite.fr / admin123 (admin)
- alice@marmite.fr / alice123 (user, elle a une recette publique et une privée)
- bob@marmite.fr / bob123 (user)

On peut aussi créer un compte avec "Inscris-toi" sur la page de connexion (ce sera toujours un user).

## Ce qu'on peut faire

User :
- voir ses recettes + les recettes publiques des autres, chercher par titre
- créer / modifier / supprimer ses recettes, choisir si elles sont publiques
- ajouter des ingrédients au catalogue
- créer des listes de courses, ajouter / cocher / retirer des articles
- ajouter tous les ingrédients d'une recette dans une liste

Admin, en plus :
- voit et peut modifier / supprimer toutes les recettes
- modifie et supprime les ingrédients du catalogue
- page Utilisateurs : changer le rôle ou supprimer un compte

Les listes de courses restent privées, même l'admin ne voit que les siennes.

## Entités

- User : email, mot de passe (hashé), rôle
- Recipe : titre, description, préparation, temps, publique ou pas (appartient à un user)
- Ingredient : nom et rayon
- ShoppingList : nom (appartient à un user)
- RecipeIngredient : table de liaison recette - ingrédient avec la quantité
- ListItem : un article d'une liste (ingrédient, quantité, coché ou pas)

## API

Il faut envoyer le token (`Authorization: Bearer ...`) partout sauf pour l'inscription et le login.
Il y a des exemples de requêtes dans `backend/request.http`.

- `POST /api/security/login`
- `POST /api/users` : inscription
- `GET /api/users` : admin
- `GET` et `PATCH /api/users/:id` : soi-même ou admin
- `DELETE /api/users/:id` : admin
- `GET` et `POST /api/recipes` (on peut filtrer avec `?search=` et `?mine=true`)
- `GET`, `PATCH` et `DELETE /api/recipes/:id`
- `GET` et `POST /api/ingredients`, `PATCH` et `DELETE /api/ingredients/:id` (admin)
- `GET` et `POST /api/shopping-lists`, `GET`, `PATCH` et `DELETE /api/shopping-lists/:id`
- `POST /api/shopping-lists/:id/items`, `PATCH` et `DELETE /api/shopping-lists/:id/items/:itemId`
- `POST /api/shopping-lists/:id/recipes/:recipeId` : ajoute les ingrédients d'une recette dans la liste

Pour la sécurité : le userId est toujours pris dans le token et pas dans le body, et on utilise l'option `fields` de Sequelize pour qu'on ne puisse pas se mettre admin tout seul. Si on n'a pas le droit on reçoit un 403.

## Composants réutilisables

- `DataTable` : le tableau utilisé pour les recettes, les ingrédients, les listes, les articles et les utilisateurs. On lui donne les colonnes, les lignes et les boutons d'action.
- `ConfirmModal` : la fenêtre de confirmation avant de supprimer.
- `Button` : le bouton du cours.

## Groupe

- Alpay ARIK
- Sacha MAWART--MICHEL
