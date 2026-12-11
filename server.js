import express from 'express';

const app = express();
const port = 3000;

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ message: 'SquadLink API is online.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log('SquadLink API running at http://localhost:' + port);
});
