const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { upload, cloudinary } = require('../config/cloudinary');

// @route   POST /api/posts
// @desc    Create a new post
router.post('/', protect, upload.array('images', 3), async (req, res) => {
  try {
    const { title, workoutPlan, hashtags } = req.body;
    
    // Parse hashtags
    let parsedHashtags = [];
    if (hashtags) {
      parsedHashtags = typeof hashtags === 'string' 
        ? hashtags.split(',').map(tag => tag.trim().toLowerCase().replace('#', ''))
        : hashtags.map(tag => tag.trim().toLowerCase().replace('#', ''));
    }

    // Process uploaded images
    const images = req.files ? req.files.map(file => ({
      url: file.path,
      publicId: file.filename
    })) : [];

    const post = await Post.create({
      title,
      workoutPlan,
      hashtags: parsedHashtags,
      images,
      author: req.user._id
    });

    const populatedPost = await Post.findById(post._id).populate('author', 'username profilePic');
    res.status(201).json(populatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts
// @desc    Get all posts with pagination and hashtag filter
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 15;
    const skip = (page - 1) * limit;
    const hashtag = req.query.hashtag;

    let query = {};
    if (hashtag) {
      query.hashtags = hashtag.toLowerCase().replace('#', '');
    }

    const total = await Post.countDocuments(query);
    const posts = await Post.find(query)
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      posts,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalPosts: total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts/user/:userId
// @desc    Get posts by user
router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .populate('author', 'username profilePic')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts/saved
// @desc    Get saved posts for current user
router.get('/saved', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPosts',
      populate: { path: 'author', select: 'username profilePic' }
    });
    res.json(user.savedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/posts/:id/like
// @desc    Toggle like on a post
router.put('/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const likeIndex = post.likes.indexOf(req.user._id);
    if (likeIndex > -1) {
      post.likes.splice(likeIndex, 1);
      post.likesCount = post.likes.length;
    } else {
      post.likes.push(req.user._id);
      post.likesCount = post.likes.length;
    }

    await post.save();
    res.json({ likes: post.likes, likesCount: post.likesCount });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/posts/:id/save
// @desc    Toggle save on a post
router.put('/:id/save', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const postId = req.params.id;

    const savedIndex = user.savedPosts.indexOf(postId);
    if (savedIndex > -1) {
      user.savedPosts.splice(savedIndex, 1);
    } else {
      user.savedPosts.push(postId);
    }

    await user.save();
    res.json({ savedPosts: user.savedPosts });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/posts/hashtags
// @desc    Get all unique hashtags
router.get('/hashtags/all', async (req, res) => {
  try {
    const hashtags = await Post.aggregate([
      { $unwind: '$hashtags' },
      { $group: { _id: '$hashtags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 20 }
    ]);
    res.json(hashtags);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
