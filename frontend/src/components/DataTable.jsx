// tableau reutilisable : on lui donne les colonnes, les lignes et les boutons
export default function DataTable({ columns, rows, actions, rowClassName, emptyText = 'Aucun élément.' }) {
  if (!rows) return <p className="loading">Chargement...</p>;
  if (rows.length === 0) return <p className="empty">{emptyText}</p>;

  return (
    <table className="table">
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key}>{column.label}</th>
          ))}
          {actions && <th></th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id} className={rowClassName ? rowClassName(row) : ''}>
            {columns.map((column) => (
              <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
            ))}
            {actions && <td className="actions">{actions(row)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
