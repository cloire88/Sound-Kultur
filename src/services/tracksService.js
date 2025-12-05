const { getPrismaClient } = require('../config/database');

const prisma = getPrismaClient();

/**
 * Increment like count for a track
 * Creates a new like record if user hasn't liked, or returns existing count
 * @param {string} trackId - Track UUID
 * @param {string} username - Username from JWT
 * @returns {Promise<{likes: number, liked: boolean}>}
 */
async function incrementLike(trackId, username) {
  // Check if track exists
  const track = await prisma.track.findUnique({
    where: { id: trackId },
    include: {
      _count: {
        select: { likes: true }
      }
    }
  });

  if (!track) {
    throw new Error('Track not found');
  }

  // Check if user already liked this track
  const existingLike = await prisma.likes.findFirst({
    where: {
      track_id: trackId,
      username: username
    }
  });

  if (existingLike) {
    // User already liked - return current count without incrementing
    return {
      likes: track._count.likes,
      liked: true,
      message: 'You already liked this track'
    };
  }

  // Create new like
  await prisma.likes.create({
    data: {
      track_id: trackId,
      username: username
    }
  });

  // Get updated count
  const updatedTrack = await prisma.track.findUnique({
    where: { id: trackId },
    include: {
      _count: {
        select: { likes: true }
      }
    }
  });

  return {
    likes: updatedTrack._count.likes,
    liked: true,
    message: 'Track liked successfully'
  };
}

/**
 * Get like count for a track
 * @param {string} trackId - Track UUID
 * @returns {Promise<number>}
 */
async function getLikeCount(trackId) {
  const track = await prisma.track.findUnique({
    where: { id: trackId },
    include: {
      _count: {
        select: { likes: true }
      }
    }
  });

  if (!track) {
    throw new Error('Track not found');
  }

  return track._count.likes;
}

async function postTrackService(uploadedBy, req) {
  const { title, artist, genre } = req.body;

  if (!req.files || !req.files.audio) {
    throw new Error("Audio file is required");
  }

  // Cloudinary URLs extracted from multer-storage-cloudinary result
  const audioUrl = req.files.audio[0].path;
  const albumUrl = req.files.album ? req.files.album[0].path : null;

  // Insert into DB
  const track = await prisma.track.create({
    data: {
      title,
      artist: artist || "No Artist",
      genre: genre || "No Genre",
      uploaded_by: uploadedBy,
      album_img: albumUrl,
      audio_url: audioUrl,
      // audio is stored in Cloudinary, you decide DB column name!
      // If you want to store audio URL, add column in Prisma
    },
  });

  return {
    track,
    audioUrl,
    albumUrl,
  };
}

async function getTrackService(id) {
  const t = await prisma.track.findUnique({
    where: { id },
    include: { likes: true }
  });

  if (!t) return null;

  return {
    id: t.id,
    title: t.title,
    artist: t.artist,
    genre: t.genre,
    albumImage: t.album_img,
    audioSrc: t.audio_url,
    uploadedBy: t.uploaded_by,
    uploadedAt: t.uploaded_at,
    likes: t.likes.length
  };
};


module.exports = {
  incrementLike,
  getLikeCount,
  postTrackService,
  getTrackService,
};
