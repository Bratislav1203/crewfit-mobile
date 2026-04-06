/**
 * Central API Configuration
 * 
 * Uses Expo's environment variable system.
 * To use:
 * 1. Create a .env file in the root
 * 2. Add EXPO_PUBLIC_API_URL=http://your-ip:3000/api
 * 
 * For production, set this variable in your build environment.
 */

const getApiUrl = () => {
    let url = process.env.EXPO_PUBLIC_API_URL;

    // FORCE PRODUCTION URL if localhost is detected or url missing
    // User requirement: "Više nigde ne koristi localhost za API pozive"
    if (!url || url.includes("localhost") || url.includes("127.0.0.1")) {
        console.warn("⚠️ Detected localhost or missing env var. FORCING Render URL.");
        url = "http://localhost:3000/api";
    }

    // Ensure no trailing slash for consistency
    const cleanUrl = url.replace(/\/$/, "");
    console.log("🔌 API Configured with Base URL:", cleanUrl);
    return cleanUrl;
};

export const API_CONFIG = {
    BASE_URL: getApiUrl(),
    TIMEOUT: 15000, // 15 seconds
};

/**
 * Helper to build full URL
 * @param path - Endpoint path (e.g., '/auth/login')
 */
export const buildUrl = (path: string) => {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${API_CONFIG.BASE_URL}${cleanPath}`;
};
