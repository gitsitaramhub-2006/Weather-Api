import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// View engine configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Static files middleware
app.use(express.static(path.join(__dirname, 'public')));

// Body parsing middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Routes
import weatherRoutes from './routes/weather.js';
app.use('/', weatherRoutes);

// Error handling middleware (must be after routes)
app.use((err, req, res, next) => {
  console.error("Error",err.stack);
  if (res.headersSent) {
    return next(err);
  }
  const statusCode = err.status || 500;
  //render error page for HTML requests
  res.status(statusCode).render('error', { 
    error: err || 'Internal Server Error', 
    statusCode: statusCode,
  error:NODE_ENV === 'development' ? err.message : 'An unexpected error occurred'
  });
});
// 404 handler (must be last, after all routes and error handlers)
app.use((req,res)=>{
  res.status(404).render('404',{url:req.url})
})
 
// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${NODE_ENV}`);
  console.log(`⏰ Started at: ${new Date().toISOString()}\n`);
});
