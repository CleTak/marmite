import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';

const CATEGORIES = ['Fruits et légumes', 'Viande et poisson', 'Frais', 'Épicerie', 'Boissons', 'Autre'];
const DEFAULT_ITEM = { name: '', category: 'Autre' };

function CategorySelect(props) {
  return (
    <select name="category" {...props}>
      {CATEGORIES.map((category) => (
        <option key={category}>{category}</option>
      ))}
    </select>
  );
}

export default function Ingredients({ user }) {
  const [ingredients, setIngredients] = useState();
  const [addItem, setAddItem] = useState(DEFAULT_ITEM);
  const [editItem, setEditItem] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState(null);
  const isAdmin = user.role === 'admin';

  useEffect(() => {
    api('/ingredients').then(setIngredients);
  }, []);

  function handleAddChange(event) {
    setAddItem({ ...addItem, [event.currentTarget.name]: event.currentTarget.value });
  }

  function handleEditChange(event) {
    setEditItem({ ...editItem, [event.currentTarget.name]: event.currentTarget.value });
  }

  async function handleAdd(event) {
    event.preventDefault();
    try {
      await api('/ingredients', 'POST', addItem);
      // on recharge la liste pour garder l'ordre alphabetique
      setIngredients(await api('/ingredients'));
      setAddItem(DEFAULT_ITEM);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSave() {
    try {
      await api('/ingredients/' + editItem.id, 'PATCH', editItem);
      setIngredients(await api('/ingredients'));
      setEditItem(null);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    try {
      await api('/ingredients/' + toDelete.id, 'DELETE');
      setIngredients((oldIngredients) => oldIngredients.filter((i) => i.id !== toDelete.id));
    } catch (err) {
      setError(err.message);
    }
    setToDelete(null);
  }

  const isEditing = (row) => editItem && editItem.id === row.id;

  const columns = [
    {
      key: 'name',
      label: 'Nom',
      render: (row) =>
        isEditing(row) ? <input name="name" value={editItem.name} onChange={handleEditChange} /> : row.name,
    },
    {
      key: 'category',
      label: 'Rayon',
      render: (row) =>
        isEditing(row) ? <CategorySelect value={editItem.category} onChange={handleEditChange} /> : row.category,
    },
  ];

  function renderActions(row) {
    if (isEditing(row)) {
      return (
        <>
          <Button content="Enregistrer" className="primary" onClick={handleSave} />
          <Button content="Annuler" onClick={() => setEditItem(null)} />
        </>
      );
    }
    return (
      <>
        <Button content="Modifier" onClick={() => setEditItem({ ...row })} />
        <Button content="Supprimer" className="danger" onClick={() => setToDelete(row)} />
      </>
    );
  }

  return (
    <section>
      <div className="toolbar">
        <h2>Ingrédients</h2>
      </div>

      <form className="inline-form" onSubmit={handleAdd}>
        <input name="name" placeholder="Nouvel ingrédient" value={addItem.name} onChange={handleAddChange} required />
        <CategorySelect value={addItem.category} onChange={handleAddChange} />
        <Button type="submit" className="primary" content="Ajouter" />
      </form>
      {!isAdmin && <p className="muted small">Seul un administrateur peut modifier ou supprimer un ingrédient.</p>}
      {error && <p className="error">{error}</p>}

      <DataTable
        columns={columns}
        rows={ingredients}
        actions={isAdmin ? renderActions : null}
        emptyText="Pas encore d'ingrédients."
      />

      <ConfirmModal
        message={toDelete && `Supprimer "${toDelete.name}" ? Il sera retiré de toutes les recettes et listes.`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
