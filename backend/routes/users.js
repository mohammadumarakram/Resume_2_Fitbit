const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Post = require('../models/Post');

// @route   GET /api/users/top
// @desc    Get top users by total likes
router.get('/top', async (req, res) => {
  try {
    const topUsers = await Post.aggregate([
      { $group: { 
        _id: '$author', 
        totalLikes: { $sum: '$likesCount' },
        postCount: { $sum: 1 }
      }},
      { $sort: { totalLikes: -1 } },
      { $limit: 10 },
      { $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'user'
      }},
      { $unwind: '$user' },
      { $project: {
        _id: '$user._id',
        username: '$user.username',
        profilePic: '$user.profilePic',
        totalLikes: 1,
        postCount: 1
      }}
    ]);
    res.json(topUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -savedPosts');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user's total likes
    const likesData = await Post.aggregate([
      { $match: { author: user._id } },
      { $group: { _id: null, totalLikes: { $sum: '$likesCount' } } }
    ]);
    
    res.json({
      ...user.toObject(),
      totalLikes: likesData[0]?.totalLikes || 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
