import express from 'express';
import { getWeather } from '../controllers/weatherController.js';
const router = express.Router();
//Hone page route
router.get('/', (req, res) => {
    res.render('index', { weather: null, error: null, city: ''  });
});
//Weather fetch route
router.post('/search', async (req, res,next) => {
    try {
        const city = req.body.city;
        if (!city) {
            return res.render('index', { weather: null, error: 'Please enter a city name', city: '' });
        }
        const weatherData = await getWeather(city);
        res.render('index', { weather: weatherData, error: null, city: city });
    } catch (error) {
        res.render('index', { weather: null, error: error.message, city: req.body.city || '' });    
    }
});
//API endpoint route weather data in JSON
router.get('/api/weather/:city', async (req, res,next) => {
    try {
        const city = req.params.city;
        if (!city) {
            return res.status(400).json({ error: 'City name is required',success:false  });
        }
        const weatherData = await getWeather(city);
        res.json({ data: weatherData, success: true });
    } catch (error) {
        const statusCode = error.message.includes('not found') ? 404 : 500;
        res.status(statusCode).json({ error: error.message, success: false });
    }
});
export default router;