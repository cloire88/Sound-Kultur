// API Configuration
const API_URL = 'http://localhost:3000/api';

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  const notificationMessage = document.getElementById('notification-message');
  
  notificationMessage.textContent = message;
  notification.className = `notification ${type}`;
  notification.style.display = 'block';
  
  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

// Handle login form submission
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value;
  
  // Basic validation
  if (!username || !password) {
    showNotification('Please fill in all fields', 'error');
    return;
  }
  
  try {
    // Disable submit button
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';
    
    // Call login API
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        username,
        password,
      }),
    });
    
    const data = await response.json();
    
    if (response.ok && data.success) {
      // Store token and user info
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('username', data.data.user.username);
      
      showNotification('Login successful! Redirecting...', 'success');
      
      // Redirect to main page
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } else {
      // Show error message
      showNotification(data.message || 'Login failed', 'error');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Login';
    }
  } catch (error) {
    console.error('Login error:', error);
    showNotification('Connection error. Please check if the server is running.', 'error');
    
    // Re-enable submit button
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Login';
  }
});

// Check if user is already logged in
window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (token) {
    // Verify token is still valid by calling protected endpoint
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        // Token valid, redirect to main page
        window.location.href = 'index.html';
      } else {
        // Token invalid or expired, clear it
        localStorage.removeItem('token');
        localStorage.removeItem('username');
      }
    } catch (error) {
      // Network error or server down, clear token
      localStorage.removeItem('token');
      localStorage.removeItem('username');
    }
  }
});
