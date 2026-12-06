import { useEffect, useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';
import DataTable from '../components/DataTable';
import ConfirmModal from '../components/ConfirmModal';

export default function Users({ user }) {
  const [users, setUsers] = useState();
  const [toDelete, setToDelete] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api('/users').then(setUsers);
  }, []);

  async function changeRole(target, role) {
    try {
      await api('/users/' + target.id, 'PATCH', { role });
      setUsers(await api('/users'));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    try {
      await api('/users/' + toDelete.id, 'DELETE');
      setUsers((oldUsers) => oldUsers.filter((u) => u.id !== toDelete.id));
    } catch (err) {
      setError(err.message);
    }
    setToDelete(null);
  }

  const columns = [
    { key: 'username', label: 'Email' },
    {
      key: 'role',
      label: 'Rôle',
      render: (row) => {
        // on ne peut pas changer son propre rôle
        if (row.id === user.id) return 'admin (toi)';
        return (
          <select value={row.role} onChange={(event) => changeRole(row, event.currentTarget.value)}>
            <option value="user">user</option>
            <option value="admin">admin</option>
          </select>
        );
      },
    },
    { key: 'createdAt', label: 'Inscrit le', render: (row) => new Date(row.createdAt).toLocaleDateString('fr-FR') },
  ];

  return (
    <section>
      <div className="toolbar">
        <h2>Utilisateurs</h2>
      </div>
      {error && <p className="error">{error}</p>}

      <DataTable
        columns={columns}
        rows={users}
        actions={(row) =>
          row.id !== user.id && <Button content="Supprimer" className="danger" onClick={() => setToDelete(row)} />
        }
      />

      <ConfirmModal
        message={toDelete && `Supprimer le compte ${toDelete.username} ? Ses recettes et ses listes seront supprimées aussi.`}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}
