
// =================================================================
// IMPORTANT: CONFIGURATION FILE
// =================================================================
// This file centralizes the configuration for the application.

// Determine if the app is running in the development environment (localhost)
const IS_DEVELOPMENT = window.location.hostname === 'localhost';

// --- Backend API URL ---
// WHEN DEVELOPING LOCALLY:
// Use 'http://localhost:3001' to connect to your local Node.js server.
//
// BEFORE DEPLOYING/PUBLISHING YOUR APP:
// 1. Deploy your backend server (e.g., to Render.com).
// 2. Get the public URL (e.g., 'https://your-backend-name.onrender.com').
// 3. Replace the placeholder URL below with your actual public URL.

const PRODUCTION_BACKEND_URL = 'https://novel-reader-backend.onrender.com/'; // <-- DÁN URL PUBLIC CỦA BẠN TỪ RENDER VÀO ĐÂY

export const BACKEND_API_URL = IS_DEVELOPMENT
  ? 'http://localhost:3001'
  : PRODUCTION_BACKEND_URL;
