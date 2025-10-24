const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const path = require('path'); 
// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Make the 'uploads' folder static
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));
// Health check route
app.get('/', (req, res) => {
  res.send('ReFoodLink API is running...');
});

// Mount routers (we will create these soon)
// Mount routers
const authRoutes = require('./routes/auth.routes');
const donationRoutes = require('./routes/donation.routes');
const adminRoutes = require('./routes/admin.routes'); // Add this line
const postRoutes = require('./routes/post.routes');
const uploadRoutes = require('./routes/upload.routes'); 

app.use('/api/auth', authRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/admin', adminRoutes); // And this line
app.use('/api/posts', postRoutes);
app.use('/api/upload', uploadRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));