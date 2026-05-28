// Local development URL
const LOCAL_API_URL = 'https://localhost:5000';

// Production API URL (e.g. 'https://api.valuerone.com')
// Fallback to window.location.origin if frontend and backend are hosted on the same domain.
const PROD_API_URL = ''; 

const getApiBaseUrl = (): string => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    
    // If running locally, connect to local backend
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
	console.log('URL local for this is',LOCAL_API_URL) ;
      return LOCAL_API_URL;
    }
    
    // In production, return the configured PROD_API_URL or the current domain
    return PROD_API_URL || window.location.origin;
  }
console.log('URL for this is',LOCAL_API_URL) ;
  return LOCAL_API_URL;
};

export const API_BASE_URL = getApiBaseUrl();
