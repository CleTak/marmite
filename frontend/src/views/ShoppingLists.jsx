import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';
import ShoppingListDetail from './ShoppingListDetail';

export default function ShoppingLists() {
  const [lists, setLists] = useState();
  const [name, setName] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState(null);

  // on recharge en revenant du détail pour avoir les bons compteurs
  useEffect(() => {
    if (selectedId) return;
    api('/shopping-lists').then(setLists);
  }, [selectedId]);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      await api('/shopping-lists', 'POST', { name });
      setLists(await api('/shopping-lists'));
      setName('');
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    try {
      await api('/shopping-lists/' + toDelete.id, 'DELETE');
      setLists((oldLists) => oldLists.filter((list) => list.id !== toDelete.id));
    } catch (err) {
      setError(err.message);
    }
    setToDelete(null);
  }

  if (selectedId) {
    return <ShoppingListDetail id={selectedId} onBack={() => setSelectedId(null)} />;
  }

  const columns = [
    {
      key: 'name',
      label: 'Liste',
      render: (list) => (
        <button className="link" onClick={() => setSelectedId(list.id)}>
          {list.name}
        </button>
      ),
    },
    {
      key: 'items',
      label: 'Articles cochés',
      render: (list) => `${list.items.filter((item) => item.checked).length} / ${list.items.length}`,
    },
    { key: 'createdAt', label: 'Créée le', render: (list) => new Date(list.createdAt).toLocaleDateString('fr-FR') },
  ];

  return (
    <section>
      <div className="toolbar">
        <h2>Mes listes de courses</h2>
      </div>

      <form className="inline-form" onSubmit={handleCreate}>
        <input
          placeholder="Nom de la nouvelle liste"
          value={name}
          onChange={(event) => setName(event.currentTarget.value)}
          required
        />
        <Button type="submit" className="primary" content="Créer" />
      </form>
      {error && <p className="error">{error}</p>}

      <DataTable
        columns={columns}
        rows={lists}
        emptyText="Tu n'as pas encore de liste."
        actions={(list) => (
          <>
            <Button content="Ouvrir" onClick={() => setSelectedId(list.id)} />
            <Button content="Supprimer" className="danger" onClick={() => setToDelete(list)} />
          </>
        )}
      />

      <ConfirmModal
        message={toDelete && `Supprimer la liste ${toDelete.name} ?`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
