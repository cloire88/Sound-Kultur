const API_BASE_URL = "http://localhost:3000"; // <--- YOUR REAL BACKEND PORT

// Check authentication on page load
const token = localStorage.getItem('token');
if (!token) {
  alert('You must be logged in to upload songs');
  window.location.href = 'login.html';
}

// popup notifications
function showNotification(message, type = "success") {
  const container = document.getElementById("notificationContainer");
  if (!container) return;

  const notification = document.createElement("div");
  notification.className = `notification ${type}`;

  const messageEl = document.createElement("div");
  messageEl.className = "notification-message";
  messageEl.textContent = message;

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

  // notif 5 detik
  setTimeout(() => {
    hideNotification(notification);
  }, 5000);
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

// album image preview
document.addEventListener("DOMContentLoaded", () => {
  const albumImageInput = document.getElementById("albumImageInput");
  const imagePreview = document.getElementById("imagePreview");

  if (albumImageInput && imagePreview) {
    albumImageInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          imagePreview.innerHTML = "";
          
          const img = document.createElement("img");
          img.src = event.target.result;
          img.alt = "Album cover preview";
          imagePreview.appendChild(img);
        };
        reader.readAsDataURL(file);
      } else {
        imagePreview.innerHTML = '<p class="preview-placeholder">No image selected</p>';
      }
    });
  }

  // form handler
  const form = document.querySelector("form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // grab form data
      const audioFile = form.querySelector('input[type="file"][accept="audio/*"]').files[0];
      const songTitle = document.getElementById("title").value.trim();
      const artist = document.getElementById("artist").value.trim();
      const genre = document.getElementById("genre").value.trim();
      const albumImage = document.getElementById("albumImageInput"); 

      // check 
      if (!audioFile) {
        showNotification("Please select an audio file", "error");
        return;
      }

      if (!songTitle) {
        showNotification("Please enter a song title", "error");
        return;
      }

      if (!artist) {
        showNotification("Please enter an artist name", "error");
        return;
      }

      if (!genre) {
        showNotification("Please enter a genre", "error");
        return;
      }

      if (!albumImage.files[0]) {
        showNotification("Please select an album image", "error");
        return;
      }

      // upload
      const formData = new FormData();
      formData.append("audio", audioFile);   
      formData.append("album", albumImage.files[0]);
      formData.append("title", songTitle);
      formData.append("artist", artist);
      formData.append("genre", genre);

      showNotification("Uploading song...");

      try {
      const res = await fetch(`${API_BASE_URL}/api/tracks`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      body: formData, // DO NOT set Content-Type manually
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Upload failed");
    }

    showNotification("Song uploaded successfully!", "success");

    form.reset();
    imagePreview.innerHTML = '<p class="preview-placeholder">No image selected</p>';
  } catch (error) {
    console.error(error);
    showNotification(error.message, "error");
  }
    });
  }
});

