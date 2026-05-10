const User = require('../models/User');
const Follow = require('../models/Follow');

// Get all users
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('first_name last_name username email');
        res.json(users);
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Get a user by ID
exports.getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('first_name last_name username email');
        if (!user) {
            return res.status(404).json({ status: 'Failed', message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Follow a user
exports.followUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const currentUserId = req.user._id.toString();

        if (currentUserId === userId) {
            return res.status(400).json({ status: 'Failed', message: 'You cannot follow yourself' });
        }

        const targetUser = await User.findById(userId);
        if (!targetUser) {
            return res.status(404).json({ status: 'Failed', message: 'User not found' });
        }

        const existingFollow = await Follow.findOne({ follower: currentUserId, following: userId });
        if (existingFollow) {
            return res.status(409).json({ status: 'Failed', message: 'You are already following this user' });
        }

        await Follow.create({
            follower: currentUserId,
            following: userId
        });

        return res.status(201).json({ status: 'Success', message: 'User followed successfully' });
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Unfollow a user
exports.unfollowUser = async (req, res) => {
    try {
        const userId = req.params.id;
        await Follow.findOneAndDelete({
            follower: req.user._id,
            following: userId
        });
        res.json({ status: 'Success', message: 'User unfollowed successfully' });
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Get followers of a user
exports.getFollowers = async (req, res) => {
    try {
        const userId = req.params.id;
        const followers = await Follow.find({ following: userId }).populate('follower', 'username');
        res.json(followers);
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Get users followed by a user
exports.getFollowing = async (req, res) => {
    try {
        const userId = req.params.id;
        const following = await Follow.find({ follower: userId }).populate('following', 'username');
        res.json(following);
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('first_name last_name username email');
        res.json(user);
    } catch (error) {
        res.status(500).json({ status: 'Error', message: error.message });
    }
};