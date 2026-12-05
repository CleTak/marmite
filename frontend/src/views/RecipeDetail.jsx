import Button from '../components/Button';

export default function RecipeDetail({ recipe, canEdit, onBack, onEdit, onDelete }) {
  return (
    <article className="recipe">
      <Button content="Retour aux recettes" className="link back" onClick={onBack} />

      <div className="recipe-head">
        <div>
          <h2>{recipe.title}</h2>
          <p className="muted">
            par {recipe.owner.username}
            {recipe.prepTime ? ' - ' + recipe.prepTime + ' min' : ''}
            {recipe.isPublic ? ' - publique' : ' - privée'}
          </p>
        </div>
        {canEdit && (
          <div className="actions">
            <Button content="Modifier" onClick={() => onEdit(recipe)} />
            <Button content="Supprimer" className="danger" onClick={() => onDelete(recipe)} />
          </div>
        )}
      </div>

      {recipe.description && <p>{recipe.description}</p>}

      <div className="recipe-body">
        <div className="card">
          <h3>Ingrédients</h3>
          {recipe.ingredients.length === 0 && <p className="muted">Aucun ingrédient.</p>}
          <ul className="ingredients">
            {recipe.ingredients.map((ingredient) => (
              <li key={ingredient.id}>
                <span>{ingredient.name}</span>
                <span className="muted">{ingredient.RecipeIngredient.quantity}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3>Préparation</h3>
          <p className="instructions">{recipe.instructions || "Pas encore d'instructions."}</p>
        </div>
      </div>
    </article>
  );
}
