import express from 'express';

const app = express();

app.get('/', (req, res) => {
  res.send('AI Finance Platform API');
});

export default app;
