require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');

const app = express();

connectDB();

app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', authRoutes);

app.get('/ping', (req, res) => {
    res.send('MinLish Server is running smooth!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hệ thống Backend đang chạy trên cổng ${PORT}`);
});