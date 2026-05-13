import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import settingRoutes from './routes/setting';
import printRoutes from './routes/print';
import inventoryRoutes from './routes/inventory';

const app = express();
const PORT = process.env.PORT || 5188;

app.use(cors());
app.use(express.json());

// API routes
app.use('/apis/setting', settingRoutes);
app.use('/apis/print', printRoutes);
app.use('/apis/inventory', inventoryRoutes);

// Serve frontend in production (when public/ exists after building frontend)
const publicDir = path.join(__dirname, '../public');
const indexHtml = path.join(publicDir, 'index.html');
if (fs.existsSync(indexHtml)) {
  app.use(express.static(publicDir));
  app.get('*', (_req, res) => {
    res.sendFile(indexHtml);
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
