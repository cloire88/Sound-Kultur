// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

/**
 * Get auth header with JWT token
 * @returns {Object} Authorization header or empty object
 */
export function authHeader() {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

/**
 * Check if user is authenticated
 * @returns {boolean}
 */
export function isAuthenticated() {
  return !!localStorage.getItem('token');
}

/**
 * Generic GET request
 * @param {string} endpoint - API endpoint (e.g., '/tracks')
 * @param {Object} options - Additional fetch options
 * @returns {Promise<Object>} Response data
 */
export async function apiGet(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...options.headers
    },
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      status: response.status,
      message: data.message || 'Request failed',
      data
    };
  }

  return data;
}

/**
 * Generic POST request
 * @param {string} endpoint - API endpoint
 * @param {Object} body - Request body
 * @param {Object} options - Additional fetch options
 * @returns {Promise<Object>} Response data
 */
export async function apiPost(endpoint, body = null, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...options.headers
    },
    body: body ? JSON.stringify(body) : null,
    ...options
  });

  const data = await response.json();

  if (!response.ok) {
    throw {
      status: response.status,
      message: data.message || 'Request failed',
      data
    };
  }

  return data;
}

/**
 * Fetch all tracks
 * @param {string} genre - Optional genre filter
 * @returns {Promise<Array>} Array of tracks
 */
export async function fetchTracks(genre = null) {
  const endpoint = genre && genre !== 'all' ? `/tracks?genre=${encodeURIComponent(genre)}` : '/tracks';
  const response = await apiGet(endpoint);
  return response.data;
}

/**
 * Fetch track by ID
 * @param {string} id - Track UUID
 * @returns {Promise<Object>} Track data
 */
export async function fetchTrackById(id) {
  const response = await apiGet(`/tracks/${id}`);
  return response.data;
}

/**
 * Like a track
 * @param {string} id - Track UUID
 * @returns {Promise<Object>} Updated track data
 */
export async function likeTrack(id) {
  return await apiPost(`/tracks/${id}/like`);
}

/**
 * Get like count for a track
 * @param {string} id - Track UUID
 * @returns {Promise<number>} Like count
 */
export async function getLikeCount(id) {
  const response = await apiGet(`/tracks/${id}/likes`);
  return response.data.likes;
}
