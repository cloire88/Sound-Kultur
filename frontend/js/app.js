import { fetchTracks, fetchTrackById, likeTrack, isAuthenticated } from './api.js';

// DOM Elements
const songListEl = document.getElementById("songList");
const playerContentEl = document.getElementById("playerContent");
const genreFilterEl = document.getElementById("genreFilter");
const logoutBtn = document.getElementById("logoutBtn");
const uploadBtn = document.getElementById("uploadBtn");
const headerActions = document.getElementById("headerActions");

// State
let activeSongId = null;
let currentGenreFilter = "all";
let allTracks = [];

/**
 * Format upload date
 */
function formatUploadDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "";
  
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
}

/**
 * Get unique genres from tracks
 */
function getUniqueGenres() {
  const genres = allTracks
    .map(t => t.genre)
    .filter(g => g && g !== "No Genre");
  return [...new Set(genres)].sort();
}

/**
 * Populate genre filter dropdown
 */
function populateGenreFilter() {
  if (!genreFilterEl) return;
  
  const genres = getUniqueGenres();
  genreFilterEl.innerHTML = '<option value="all">All Genres</option>';
  
  genres.forEach(genre => {
    const option = document.createElement("option");
    option.value = genre;
    option.textContent = genre;
    genreFilterEl.appendChild(option);
  });
  
  genreFilterEl.value = currentGenreFilter;
}

/**
 * Load tracks from backend
 */
async function loadTracks() {
  try {
    allTracks = await fetchTracks(currentGenreFilter);
    renderSongList();
    populateGenreFilter();
  } catch (error) {
    console.error('Error loading tracks:', error);
    showNotification('Failed to load tracks', 'error');
  }
}

/**
 * Render song list
 */
function renderSongList() {
  if (!songListEl) return;

  songListEl.innerHTML = "";

  const filteredSongs = currentGenreFilter === "all"
    ? allTracks
    : allTracks.filter(s => s.genre === currentGenreFilter);

  if (filteredSongs.length === 0) {
    songListEl.innerHTML = '<div class="no-songs">No songs found</div>';
    return;
  }

  filteredSongs.forEach(song => {
    const songItem = document.createElement("div");
    songItem.className = "song-item";
    if (song.id === activeSongId) {
      songItem.classList.add("active");
    }

    // Store track ID in data attribute
    songItem.dataset.trackId = song.id;

    // Song info (centered layout)
    const songInfo = document.createElement("div");
    songInfo.className = "song-item-info";

    const title = document.createElement("div");
    title.className = "song-item-title";
    title.textContent = song.title;
    songInfo.appendChild(title);

    const artist = document.createElement("div");
    artist.className = "song-item-artist";
    artist.textContent = song.artist;
    songInfo.appendChild(artist);

    const uploadDate = document.createElement("div");
    uploadDate.className = "song-item-date";
    uploadDate.textContent = formatUploadDate(song.uploadedAt);
    songInfo.appendChild(uploadDate);

    songItem.appendChild(songInfo);

    // Click handler - load track into player
    songItem.addEventListener("click", () => {
      loadTrack(song.id);
    });

    songListEl.appendChild(songItem);
  });
}

/**
 * Load track into player
 */
async function loadTrack(id) {
  try {
    const track = await fetchTrackById(id);
    activeSongId = id;
    renderPlayer(track);
    renderSongList(); // Re-render to update active state
  } catch (error) {
    console.error('Error loading track:', error);
    if (error.status === 404) {
      showNotification('Track not found', 'error');
    } else {
      showNotification('Failed to load track', 'error');
    }
  }
}

/**
 * Render player pane with track data
 */
function renderPlayer(track) {
  if (!playerContentEl) return;

  // Build the HTML structure
  playerContentEl.innerHTML = `
    <div class="album-container">
      <img 
        src="${track.albumImage || 'https://via.placeholder.com/400x400.png?text=No+Image'}" 
        alt="${track.title}" 
        class="album-img"
      />
    </div>

    <div class="player-info">
      <div class="player-header-row">
        <div class="title-section">
          <h2 class="player-title">${track.title}</h2>
          <p class="player-artist">${track.genre || 'Unknown Genre'}</p>
        </div>
        <div class="player-meta-info">
          <span class="meta-item">Uploader: ${track.uploadedBy || 'Unknown'}</span>
          <span class="meta-item">Uploaded: ${formatUploadDate(track.uploadedAt)}</span>
        </div>
      </div>
      
      <div class="like-section">
        <button 
          class="like-btn ${!isAuthenticated() ? 'disabled' : ''}" 
          id="likeBtn" 
          data-track-id="${track.id}"
          title="${!isAuthenticated() ? 'Login to like this track' : 'Like this track'}"
          ${!isAuthenticated() ? 'disabled' : ''}
        >
          ❤ Like
        </button>
        <span class="like-count" id="likeCount">${track.likes || 0}</span>
      </div>
    </div>

    <div class="audio-wrapper">
      <audio controls ${track.audioSrc ? `src="${track.audioSrc}"` : ''}>
        ${!track.audioUrl ? 'Audio not available. Upload functionality coming soon.' : 'Your browser does not support the audio element.'}
      </audio>
    </div>
  `;

  // Attach event listeners after rendering
  const likeBtn = document.getElementById('likeBtn');
  if (likeBtn) {
    if (!isAuthenticated()) {
      likeBtn.addEventListener("click", () => {
        showNotification('Please login to like tracks', 'error');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 1500);
      });
    } else {
      likeBtn.addEventListener("click", async () => {
        await handleLike(track.id);
      });
    }
  }
}

/**
 * Handle like button click
 */
async function handleLike(trackId) {
  const likeBtn = document.getElementById('likeBtn');
  const likeCountEl = document.getElementById('likeCount');

  if (!likeBtn || !likeCountEl) return;

  try {
    likeBtn.disabled = true;
    
    const response = await likeTrack(trackId);
    
    // Update like count
    likeCountEl.textContent = response.data.likes;
    
    // No notification on success - just update the count silently
    
    // Re-enable after short delay
    setTimeout(() => {
      likeBtn.disabled = false;
    }, 500);

  } catch (error) {
    console.error('Error liking track:', error);
    
    if (error.status === 401) {
      showNotification('Please login to like tracks', 'error');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
    } else if (error.status === 429) {
      showNotification('Too many like attempts. Slow down.', 'error');
      setTimeout(() => {
        likeBtn.disabled = false;
      }, 3000);
    } else if (error.status === 404) {
      showNotification('Track not found', 'error');
      likeBtn.disabled = false;
    } else {
      showNotification(error.message || 'Failed to like track', 'error');
      likeBtn.disabled = false;
    }
  }
}

/**
 * Show notification
 */
function showNotification(message, type = 'success') {
  // Create notification element if doesn't exist
  let notification = document.getElementById('notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = 'notification';
    document.body.appendChild(notification);
  }

  notification.textContent = message;
  notification.className = `notification ${type}`;
  notification.style.display = 'block';

  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

/**
 * Update UI based on auth status
 */
function updateUIForAuthStatus() {
  const isLoggedIn = isAuthenticated();
  
  if (isLoggedIn) {
    // User is logged in - show upload and logout buttons
    if (uploadBtn) uploadBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';
  } else {
    // User is not logged in - hide upload and logout, show login button
    if (uploadBtn) uploadBtn.style.display = 'none';
    if (logoutBtn) logoutBtn.style.display = 'none';
    
    // Add login button if not exists
    if (headerActions && !document.getElementById('loginBtn')) {
      const loginBtn = document.createElement('a');
      loginBtn.id = 'loginBtn';
      loginBtn.href = 'login.html';
      loginBtn.className = 'btn-action';
      loginBtn.textContent = 'Login';
      headerActions.appendChild(loginBtn);
    }
  }
}

/**
 * Initialize app
 */
async function init() {
  // Update UI for auth status
  updateUIForAuthStatus();

  // Genre filter listener
  if (genreFilterEl) {
    genreFilterEl.addEventListener("change", () => {
      currentGenreFilter = genreFilterEl.value || "all";
      loadTracks();
    });
  }

  // Logout handler
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      // Clear all auth data
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('jwt');
      localStorage.removeItem('currentUser');
      
      // Redirect to login
      window.location.href = "login.html";
    });
  }

  // Load tracks
  await loadTracks();

  // Load first track if available
  if (allTracks.length > 0 && !activeSongId) {
    loadTrack(allTracks[0].id);
  }
}

// Start app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}


