import express from 'express';
import cors from 'cors';
import path from 'path';
import eventsRouter from './routes/events';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// API routes
app.use('/api', eventsRouter);

// Serve static files in production
// When compiled: __dirname = server/dist, so ../../client/dist works
// When running with tsx: __dirname = server/src, so ../../client/dist also works
const clientBuildPath = path.resolve(__dirname, '../../client/dist');
app.use(express.static(clientBuildPath));
app.get('*', (_req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
