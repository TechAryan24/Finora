import express from 'express';
import accountRoutes from './routes/account.route';

import transactionRoutes from './routes/transaction.route';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('AI Finance Platform API');
});

app.use('/api/accounts', accountRoutes);
app.use('/api/transactions', transactionRoutes);

export default app;
