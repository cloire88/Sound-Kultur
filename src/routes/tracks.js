const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  getAllTracks, 
  getTrackById, 
  likeTrack, 
  getTrackLikes, 
  postTrack, 
  streamTrack,
  getAlbumImage } = require('../controllers/tracksController');
const { authenticateToken } = require('../middleware/auth');
const { validateTrackId } = require('../middleware/validation');
const { upload } = require ('../utils/upload.js');

const router = express.Router();

/**
 * Rate limiter for like endpoint
 * Prevents spam liking
 * 5 requests per minute per IP
 */
const likeLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 5, // 5 requests per windowMs
  message: {
    success: false,
    message: 'Too many like attempts. Slow down.',
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
  // Skip successful requests that don't create a like (already liked)
  skipSuccessfulRequests: false,
  // Skip failed requests (errors)
  skipFailedRequests: true,
});

/**
 * @route   POST /api/tracks
 * @desc    Upload a new track
 * @access  Public (or protect later)
 */
router.post(
  "/",
  upload.fields([
    { name: "audio", maxCount: 1 },
    { name: "album", maxCount: 1 },
  ]), authenticateToken, postTrack
);


/**
 * @route   GET /api/tracks
 * @desc    Get all tracks (with optional genre filter)
 * @access  Public
 */
router.get('/', getAllTracks);

/**
 * @route   GET /api/tracks/:id/likes
 * @desc    Get like count for a track
 * @access  Public
 */
router.get('/:id/likes', validateTrackId, getTrackLikes);

/**
 * @route   POST /api/tracks/:id/like
 * @desc    Like a track (increment like count)
 * @access  Private (requires JWT)
 * @rateLimit 5 requests per minute per IP
 */
router.post('/:id/like', validateTrackId, authenticateToken, likeLimiter, likeTrack);

/**
 * @route   GET /api/tracks/:id
 * @desc    Get track by ID
 * @access  Public
 */
router.get('/:id', validateTrackId, getTrackById);



router.get("/stream/:id", validateTrackId, streamTrack);



module.exports = router;
