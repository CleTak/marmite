import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';

const EMPTY_RECIPE = { title: '', description: '', instructions: '', prepTime: '', isPublic: false, ingredients: [] };

function toForm(recipe) {
  return {
    title: recipe.title,
    description: recipe.description || '',
    instructions: recipe.instructions || '',
    prepTime: recipe.prepTime || '',
    isPublic: recipe.isPublic,
    ingredients: recipe.ingredients.map((ingredient) => ({
      ingredientId: ingredient.id,
      quantity: ingredient.RecipeIngredient.quantity || '',
    })),
  };
}

export default function RecipeForm({ recipe, onSaved, onCancel }) {
  const [form, setForm] = useState(recipe.id ? toForm(recipe) : EMPTY_RECIPE);
  const [allIngredients, setAllIngredients] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/ingredients').then(setAllIngredients);
  }, []);

  function handleChange(event) {
    const input = event.currentTarget;
    if (input.type === 'checkbox') {
      setForm({ ...form, [input.name]: input.checked });
    } else {
      setForm({ ...form, [input.name]: input.value });
    }
  }

  // modifie l'ingredient ou la quantite d'une ligne
  function changeLine(index, key, value) {
    const lines = [...form.ingredients];
    lines[index] = { ...lines[index], [key]: value };
    setForm({ ...form, ingredients: lines });
  }

  function addLine() {
    setForm({ ...form, ingredients: [...form.ingredients, { ingredientId: '', quantity: '' }] });
  }

  function removeLine(index) {
    const lines = [...form.ingredients];
    lines.splice(index, 1);
    setForm({ ...form, ingredients: lines });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const body = {
      ...form,
      prepTime: form.prepTime === '' ? null : Number(form.prepTime),
      ingredients: form.ingredients.filter((line) => line.ingredientId),
    };
    try {
      let saved;
      if (recipe.id) {
        saved = await api('/recipes/' + recipe.id, 'PATCH', body);
      } else {
        saved = await api('/recipes', 'POST', body);
      }
      onSaved(saved);
    } catch (err) {
      setError(err.message);
    }
  }

  // un ingrédient ne peut être choisi qu'une fois par recette
  const usedIds = form.ingredients.map((line) => Number(line.ingredientId));

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>{recipe.id ? 'Modifier la recette' : 'Nouvelle recette'}</h2>

      <label>
        Titre
        <input name="title" value={form.title} onChange={handleChange} required />
      </label>
      <label>
        Description
        <textarea name="description" rows="2" value={form.description} onChange={handleChange} />
      </label>
      <div className="row">
        <label>
          Temps de préparation (min)
          <input name="prepTime" type="number" min="0" value={form.prepTime} onChange={handleChange} />
        </label>
        <label className="checkbox">
          <input name="isPublic" type="checkbox" checked={form.isPublic} onChange={handleChange} />
          Partager la recette avec tout le monde
        </label>
      </div>

      <fieldset>
        <legend>Ingrédients</legend>
        {form.ingredients.map((line, index) => (
          <div className="ingredient-line" key={index}>
            <select
              value={line.ingredientId}
              onChange={(event) => changeLine(index, 'ingredientId', event.currentTarget.value)}
            >
              <option value="">-- choisir --</option>
              {allIngredients.map((ingredient) => (
                <option
                  key={ingredient.id}
                  value={ingredient.id}
                  disabled={usedIds.includes(ingredient.id) && Number(line.ingredientId) !== ingredient.id}
                >
                  {ingredient.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Quantité (ex : 200 g)"
              value={line.quantity}
              onChange={(event) => changeLine(index, 'quantity', event.currentTarget.value)}
            />
            <Button type="button" content="Retirer" className="small" onClick={() => removeLine(index)} />
          </div>
        ))}
        <Button type="button" content="+ Ajouter un ingrédient" className="link" onClick={addLine} />
      </fieldset>

      <label>
        Préparation
        <textarea name="instructions" rows="6" value={form.instructions} onChange={handleChange} />
      </label>

      {error && <p className="error">{error}</p>}
      <div className="actions">
        <Button type="button" content="Annuler" onClick={onCancel} />
        <Button type="submit" className="primary" content="Enregistrer" />
      </div>
    </form>
  );
}
