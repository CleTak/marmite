import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';

export default function Recipes({ user }) {
  const [recipes, setRecipes] = useState();
  const [search, setSearch] = useState('');
  const [onlyMine, setOnlyMine] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/recipes?search=' + encodeURIComponent(search) + '&mine=' + onlyMine).then(setRecipes);
  }, [search, onlyMine]);

  function canEdit(recipe) {
    return recipe.userId === user.id || user.role === 'admin';
  }

  async function handleDelete() {
    try {
      await api('/recipes/' + toDelete.id, 'DELETE');
      setRecipes((oldRecipes) => oldRecipes.filter((r) => r.id !== toDelete.id));
    } catch (err) {
      setError(err.message);
    }
    setToDelete(null);
  }

  const columns = [
    { key: 'title', label: 'Recette' },
    { key: 'prepTime', label: 'Temps', render: (recipe) => (recipe.prepTime ? recipe.prepTime + ' min' : '-') },
    { key: 'owner', label: 'Auteur', render: (recipe) => (recipe.userId === user.id ? 'moi' : recipe.owner.username) },
    {
      key: 'isPublic',
      label: 'Visibilité',
      render: (recipe) => (
        <span className={recipe.isPublic ? 'tag public' : 'tag'}>{recipe.isPublic ? 'Publique' : 'Privée'}</span>
      ),
    },
  ];

  return (
    <section>
      <div className="toolbar">
        <h2>Recettes</h2>
      </div>
      <div className="filters">
        <input
          type="search"
          placeholder="Rechercher une recette..."
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
        />
        <label className="checkbox">
          <input type="checkbox" checked={onlyMine} onChange={(event) => setOnlyMine(event.currentTarget.checked)} />
          Seulement mes recettes
        </label>
      </div>
      {error && <p className="error">{error}</p>}

      <DataTable
        columns={columns}
        rows={recipes}
        emptyText="Aucune recette trouvée."
        actions={(recipe) =>
          canEdit(recipe) && <Button content="Supprimer" className="danger" onClick={() => setToDelete(recipe)} />
        }
      />

      <ConfirmModal
        message={toDelete && `Supprimer la recette ${toDelete.title} ?`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
