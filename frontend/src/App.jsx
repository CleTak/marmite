import { useEffect, useState } from 'react';
import { api } from './api';
import Button from './components/Button';
import Login from './views/Login';
import Recipes from './views/Recipes';
import Ingredients from './views/Ingredients';
import ShoppingLists from './views/ShoppingLists';
import Users from './views/Users';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('recipes');

  useEffect(() => {
    if (!token) return;
    // atob plante sur les - et _ du jwt (base64url)
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { sub } = JSON.parse(atob(payload));
    api('/users/' + sub)
      .then(setUser)
      .catch(() => {
        localStorage.removeItem('token');
        setToken(null);
      });
  }, [token]);

  function login(newToken) {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setPage('recipes');
  }

  if (!token) return <Login onLogin={login} />;
  if (!user) return <p className="loading">Chargement...</p>;

  const isAdmin = user.role === 'admin';
  const pages = [
    { key: 'recipes', label: 'Recettes' },
    { key: 'ingredients', label: 'Ingrédients' },
    { key: 'lists', label: 'Mes listes' },
  ];
  if (isAdmin) pages.push({ key: 'users', label: 'Utilisateurs' });

  return (
    <>
      <header className="header">
        <span className="logo">Marmite</span>
        <nav>
          {pages.map((item) => (
            <Button
              key={item.key}
              content={item.label}
              className={page === item.key ? 'nav active' : 'nav'}
              onClick={() => setPage(item.key)}
            />
          ))}
        </nav>
        <div className="header-user">
          <span>{user.username}</span>
          {isAdmin && <span className="badge">admin</span>}
          <Button content="Déconnexion" onClick={logout} />
        </div>
      </header>

      <main className="container">
        {page === 'recipes' && <Recipes user={user} />}
        {page === 'ingredients' && <Ingredients user={user} />}
        {page === 'lists' && <ShoppingLists />}
        {page === 'users' && isAdmin && <Users user={user} />}
      </main>
    </>
  );
}

export default App;
