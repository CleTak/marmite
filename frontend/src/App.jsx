import { useEffect, useState } from 'react';
import { api } from './api';
import Button from './components/Button';
import Login from './views/Login';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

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
  }

  if (!token) return <Login onLogin={login} />;
  if (!user) return <p className="loading">Chargement...</p>;

  return (
    <>
      <header className="header">
        <span className="logo">Marmite</span>
        <div className="header-user">
          <span>{user.username}</span>
          {user.role === 'admin' && <span className="badge">admin</span>}
          <Button content="Déconnexion" onClick={logout} />
        </div>
      </header>

      <main className="container">
        <h2>Bienvenue !</h2>
      </main>
    </>
  );
}

export default App;
