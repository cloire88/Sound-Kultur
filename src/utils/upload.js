const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinary").default || require("../config/cloudinary");

// ONE storage, but dynamic params based on fieldname
const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    if (file.fieldname === "audio") {
      return {
        folder: "soundkultur/audio",
        resource_type: "video",   // REQUIRED for audio
        allowed_formats: ["mp3", "wav", "flac", "m4a"],
      };
    }

    if (file.fieldname === "album") {
      return {
        folder: "soundkultur/album",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      };
    }

    // default fallback
    return {
      folder: "soundkultur/other",
    };
  },
});

const upload = multer({ storage });

module.exports = { upload };
