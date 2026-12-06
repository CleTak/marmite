import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';

export default function RecipeDetail({ recipe, canEdit, onBack, onEdit, onDelete }) {
  const [lists, setLists] = useState([]);
  const [listId, setListId] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api('/shopping-lists').then((data) => {
      setLists(data);
      if (data.length > 0) setListId(data[0].id);
    });
  }, []);

  async function addToList() {
    try {
      await api('/shopping-lists/' + listId + '/recipes/' + recipe.id, 'POST');
      setMessage('Ingrédients ajoutés à la liste !');
    } catch (err) {
      setMessage(err.message);
    }
  }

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

          {recipe.ingredients.length > 0 && lists.length > 0 && (
            <div className="add-to-list">
              <select value={listId} onChange={(event) => setListId(event.currentTarget.value)}>
                {lists.map((list) => (
                  <option key={list.id} value={list.id}>
                    {list.name}
                  </option>
                ))}
              </select>
              <Button content="Ajouter à ma liste de courses" onClick={addToList} />
            </div>
          )}
          {recipe.ingredients.length > 0 && lists.length === 0 && (
            <p className="muted small">Crée une liste de courses pour y ajouter ces ingrédients.</p>
          )}
          {message && <p className="success small">{message}</p>}
        </div>

        <div>
          <h3>Préparation</h3>
          <p className="instructions">{recipe.instructions || "Pas encore d'instructions."}</p>
        </div>
      </div>
    </article>
  );
}
