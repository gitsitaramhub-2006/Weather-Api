import axios from 'axios';

// Configuration constants
const BASE_URL = 'https://api.weatherapi.com/v1/current.json';
const API_TIMEOUT = 10000; // 10 seconds

/**
 * Gets the API key from environment variables
 * @returns {string} The API key
 */
const getApiKey = () => {
  return process.env.WEATHER_API_KEY;
};

/**
 * Validates that the API key is configured
 * @throws {Error} If API key is not configured
 */
const validateApiKey = () => {
  const apiKey = getApiKey();
  if (!apiKey || apiKey.trim() === '' || apiKey === 'YOUR_WEATHER_API_KEY_HERE' || apiKey === 'your_api_key_here') {
    throw new Error(
      'Weather API key is not configured. Set WEATHER_API_KEY in your .env or environment variables.'
    );
  }
};

/**
 * Sanitizes and validates city input
 * @param {string} city - City name to validate
 * @returns {string} Sanitized city name
 * @throws {Error} If city is invalid
 */
const validateCity = (city) => {
  if (!city || typeof city !== 'string') {
    throw new Error('City name is required');
  }
  
  const sanitized = city.trim();
  
  if (sanitized.length === 0) {
    throw new Error('City name cannot be empty');
  }
  
  if (sanitized.length > 100) {
    throw new Error('City name is too long');
  }
  
  // Basic validation for special characters (allow spaces, hyphens, apostrophes for city names)
  if (!/^[a-zA-Z\s\-'.,]+$/.test(sanitized)) {
    throw new Error('City name contains invalid characters');
  }
  
  return sanitized;
};

/**
 * Fetches weather data for a given city
 * @param {string} city - City name
 * @returns {Promise<Object>} Weather data
 * @throws {Error} If API call fails or city is invalid
 */
export const getWeather = async (city) => {
  validateApiKey();
  const validatedCity = validateCity(city);
  
  try {
    const apiKey = getApiKey();
    const response = await axios.get(BASE_URL, {
      params: {
        key: apiKey,
        q: validatedCity,
        aqi: 'yes' // Include air quality data
      },
      timeout: API_TIMEOUT
    });
    
    return response.data;
  } catch (error) {
    // Handle different types of errors
    if (error.code === 'e') {
      throw new Error('Request timeout. Please try again.');
    }
    
    if (error.response) {
      // API returned an error response
      const status = error.response.status;
      const message = error.response?.data?.error?.message || 'Unable to fetch weather data';
      
      if (status === 400) {
        throw new Error(`Invalid request: ${message}`);
      } else if (status === 401) {
        throw new Error('Invalid API key. Please check your configuration.');
      } else if (status === 403) {
        throw new Error('API access forbidden. Please check your API key permissions.');
      } else if (status === 404) {
        throw new Error(`City "${validatedCity}" not found. Please check the spelling.`);
      } else if (status >= 500) {
        throw new Error('Weather service is temporarily unavailable. Please try again later.');
      }
      
      throw new Error(message);
    }
    
    if (error.request) {
      // Request was made but no response received
      throw new Error('Unable to connect to weather service. Please check your internet connection.');
    }
    
    // Other errors
    throw new Error('An unexpected error occurred while fetching weather data.');
  }
};
