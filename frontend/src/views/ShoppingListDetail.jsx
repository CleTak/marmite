import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';
import DataTable from '../components/DataTable';

const EMPTY_ITEM = { ingredientId: '', quantity: '' };

export default function ShoppingListDetail({ id, onBack }) {
  const [list, setList] = useState(null);
  const [ingredients, setIngredients] = useState([]);
  const [newItem, setNewItem] = useState(EMPTY_ITEM);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/shopping-lists/' + id).then(setList);
    api('/ingredients').then(setIngredients);
  }, [id]);

  // on recharge la liste apres chaque modif
  function reload() {
    api('/shopping-lists/' + id).then(setList);
  }

  async function toggle(item) {
    await api('/shopping-lists/' + id + '/items/' + item.id, 'PATCH', { checked: !item.checked });
    reload();
  }

  async function removeItem(item) {
    await api('/shopping-lists/' + id + '/items/' + item.id, 'DELETE');
    reload();
  }

  async function handleAdd(event) {
    event.preventDefault();
    try {
      await api('/shopping-lists/' + id + '/items', 'POST', newItem);
      reload();
      setNewItem(EMPTY_ITEM);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  if (!list) return <p className="loading">Chargement...</p>;

  // rangé par rayon, comme dans le magasin
  const items = [...list.items].sort((a, b) => a.Ingredient.category.localeCompare(b.Ingredient.category));

  const columns = [
    {
      key: 'checked',
      label: '',
      render: (item) => (
        <input
          type="checkbox"
          checked={item.checked}
          onChange={() => toggle(item)}
          aria-label={'Cocher ' + item.Ingredient.name}
        />
      ),
    },
    { key: 'name', label: 'Article', render: (item) => item.Ingredient.name },
    { key: 'quantity', label: 'Quantité' },
    { key: 'category', label: 'Rayon', render: (item) => item.Ingredient.category },
  ];

  return (
    <section>
      <Button content="Retour à mes listes" className="link back" onClick={onBack} />
      <div className="toolbar">
        <h2>{list.name}</h2>
        <span className="muted">
          {items.filter((item) => item.checked).length} / {items.length} dans le panier
        </span>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <select
          value={newItem.ingredientId}
          onChange={(event) => setNewItem({ ...newItem, ingredientId: event.currentTarget.value })}
          required
        >
          <option value="">-- ingrédient --</option>
          {ingredients.map((ingredient) => (
            <option key={ingredient.id} value={ingredient.id}>
              {ingredient.name}
            </option>
          ))}
        </select>
        <input
          placeholder="Quantité"
          value={newItem.quantity}
          onChange={(event) => setNewItem({ ...newItem, quantity: event.currentTarget.value })}
        />
        <Button type="submit" className="primary" content="Ajouter" />
      </form>
      {error && <p className="error">{error}</p>}

      <DataTable
        columns={columns}
        rows={items}
        emptyText="La liste est vide. Ajoute des articles ou les ingrédients d'une recette."
        rowClassName={(item) => (item.checked ? 'checked' : '')}
        actions={(item) => <Button content="Retirer" className="small" onClick={() => removeItem(item)} />}
      />
    </section>
  );
}
