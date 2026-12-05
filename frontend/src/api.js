const API_URL = 'http://localhost:3000/api';

export async function api(path, method = 'GET', body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('token');
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    let message = 'Erreur ' + response.status;
    try {
      const data = await response.json();
      message = data.errors.join(', ');
    } catch {
      // pas de json (sendStatus)
    }
    throw new Error(message);
  }

  // DELETE renvoie 204 sans contenu
  if (response.status === 204) {
    return null;
  }
  return response.json();
}
