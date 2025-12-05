const { incrementLike, getLikeCount, postTrackService, getTrackService } = require('../services/tracksService');
const { getPrismaClient } = require('../config/database');

const prisma = getPrismaClient();

/**
 * Get all tracks
 * GET /api/tracks
 */
async function getAllTracks(req, res, next) {
  try {
    const { genre } = req.query;

    const where = genre && genre !== 'all' ? { genre } : {};

    const tracks = await prisma.track.findMany({
      where,
      include: {
        user: {
          select: {
            username: true
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      },
      orderBy: {
        uploaded_at: 'desc'
      }
    });

    // Transform to include like count
    const tracksWithLikes = tracks.map(track => ({
      id: track.id,
      title: track.title,
      artist: track.artist,
      genre: track.genre,
      uploadedAt: track.uploaded_at,
      uploadedBy: track.user.username,
      albumImage: track.album_img,
      likes: track._count.likes,
      audioSrc: `/api/tracks/${track.id}/stream` // Placeholder for future streaming
    }));

    res.json({
      success: true,
      data: tracksWithLikes
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Get track by ID
 * GET /api/tracks/:id
 */
async function getTrackById(req, res, next) {
  try {
    const { id } = req.params;

    const track = await prisma.track.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true
          }
        },
        _count: {
          select: {
            likes: true
          }
        }
      }
    });

    if (!track) {
      return res.status(404).json({
        success: false,
        message: 'Track not found'
      });
    }

    res.json({
      success: true,
      data: {
        id: track.id,
        title: track.title,
        artist: track.artist,
        genre: track.genre,
        uploadedAt: track.uploaded_at,
        uploadedBy: track.user.username,
        albumImage: track.album_img,
        likes: track._count.likes,
        audioSrc: track.audio_url
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Like a track (auth required)
 * POST /api/tracks/:id/like
 */
async function likeTrack(req, res, next) {
  try {
    const { id } = req.params;
    
    // JWT validation already done by authenticateToken middleware
    // req.user contains { username, created_at }
    const username = req.user.username;

    // Increment like
    const result = await incrementLike(id, username);

    res.json({
      success: true,
      message: result.message,
      data: {
        trackId: id,
        likes: result.likes,
        liked: result.liked,
      },
    });
  } catch (error) {
    if (error.message === 'Track not found') {
      return res.status(404).json({
        success: false,
        message: 'Track not found',
      });
    }
    next(error);
  }
}

/**
 * Get like count for a track
 * GET /api/tracks/:id/likes
 */
async function getTrackLikes(req, res, next) {
  try {
    const { id } = req.params;

    const likes = await getLikeCount(id);

    res.json({
      success: true,
      data: {
        trackId: id,
        likes,
      },
    });
  } catch (error) {
    if (error.message === 'Track not found') {
      return res.status(404).json({
        success: false,
        message: 'Track not found',
      });
    }
    next(error);
  }
}

/**
 * Post a track
 * POST /api/track
 */

async function postTrack(req, res) {
  try {
    const uploadedBy = req.user.username;

    if (!uploadedBy) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const result = await postTrackService(uploadedBy, req);

    res.status(201).json({
      success: true,
      message: "Track uploaded successfully uyeeeee!",
      data: {
        track: result.track,
        uploadedBy: uploadedBy,
      },
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
}


async function streamTrack(req, res){
  try {
    const id = req.params.id;
    const track = await getTrackService(id);

    if (!track) {
      return res.status(404).json({ message: "Track not found" });
    }

    res.json(track);
  } catch (error) {
    console.error("Error fetching track:", error);
    res.status(500).json({ message: "Failed to fetch track" });
  }
};


module.exports = {
  getAllTracks,
  getTrackById,
  likeTrack,
  getTrackLikes,
  postTrack,
  streamTrack,
};
