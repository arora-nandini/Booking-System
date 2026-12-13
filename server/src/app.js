
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
const app = express();

app.use(cors());
app.use(express.json());


app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: ' API is running',
  });
});


app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
export default app;
