import { useState } from 'react';
import { api } from '../api';
import Button from '../components/Button';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    try {
      if (isRegister) {
        await api('/users', 'POST', { username: email, password });
      }
      const data = await api('/security/login', 'POST', { username: email, password });
      onLogin(data.token);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="login">
      <h1>Marmite</h1>
      <p className="muted">Tes recettes et tes listes de courses au même endroit.</p>

      <form className="card" onSubmit={handleSubmit}>
        <h2>{isRegister ? 'Créer un compte' : 'Connexion'}</h2>
        <label>
          Email
          <input type="email" value={email} onChange={(event) => setEmail(event.currentTarget.value)} required />
        </label>
        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.currentTarget.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <Button type="submit" className="primary" content={isRegister ? "S'inscrire" : 'Se connecter'} />
        <button type="button" className="link" onClick={() => setIsRegister(!isRegister)}>
          {isRegister ? "J'ai déjà un compte" : 'Pas encore de compte ? Inscris-toi'}
        </button>
      </form>
    </div>
  );
}
