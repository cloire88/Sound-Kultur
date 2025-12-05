// notification popup
function showNotification(message, type = "success") {
  const container = document.getElementById("notificationContainer");
  if (!container) return;

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;

  const messageEl = document.createElement("div");
  messageEl.className = "notification-message";
  messageEl.innerHTML = message;

  const closeBtn = document.createElement("button");
  closeBtn.className = "notification-close";
  closeBtn.textContent = "×";
  closeBtn.setAttribute("aria-label", "Close notification");
  closeBtn.addEventListener("click", () => {
    hideNotification(notification);
  });

  notification.appendChild(messageEl);
  notification.appendChild(closeBtn);
  container.appendChild(notification);

  // notif 8 detik
  setTimeout(() => {
    hideNotification(notification);
  }, 8000);
}

function hideNotification(notification) {
  if (!notification) return;
  notification.style.animation = "slideOut 0.3s ease-out";
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification);
    }
  }, 300);
}

// API configuration
const API_BASE_URL = 'http://localhost:3000/api';

// form handler
document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const usernameInput = form.querySelector('input[type="text"]');
    const passwordInput = form.querySelector('input[type="password"]');

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // check 
    if (!username) {
      showNotification("Please enter a username", "error");
      return;
    }

    if (!password) {
      showNotification("Please enter a password", "error");
      return;
    }

    if (password.length < 6) {
      showNotification("Password must be at least 6 characters long", "error");
      return;
    }

    try {
      // Disable submit button
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating account...';

      // Call register API
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      // success notif
      const successMessage = `Account created successfully! <a href="login.html" style="color: inherit; text-decoration: underline; font-weight: 600;">Go to Login</a>`;
      showNotification(successMessage, "success");

      form.reset();

      // Redirect to login after 2 seconds
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 2000);

    } catch (error) {
      showNotification(error.message || 'Connection error. Please check if the server is running.', "error");
    } finally {
      // Re-enable submit button
      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = false;
      submitBtn.textContent = 'Create account';
    }
  });
});

