require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const tasksRouter = require('./routes/tasks');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const mongoUri = process.env.MONGO_URI 
connectDB(mongoUri);
console.log('MONGO_URI =', process.env.MONGO_URI)
connectDB(process.env.MONGO_URI )


// Routes
app.use('/api/tasks', tasksRouter);

// Root route
app.get('/', (req, res) => res.send('Task Manager API running'));

// Start server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
