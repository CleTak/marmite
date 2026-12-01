const express = require('express');
const cors = require('cors');
const apiRouter = require('./routes/api');

const app = express();

app.use(express.json());
app.use(cors());

app.use('/api', apiRouter);

// Express 5 envoie ici les erreurs des routes async
app.use((err, req, res, next) => {
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    return res.status(422).json({ errors: err.errors.map((e) => e.message) });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError' || err.name === 'SequelizeDatabaseError') {
    return res.status(400).json({ errors: ['Données invalides'] });
  }
  console.error(err);
  res.sendStatus(err.status || 500);
});

app.listen(3000, () => {
  console.log('Server listening on port 3000');
});
