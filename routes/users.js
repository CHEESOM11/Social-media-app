const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const auth = require("../middleware/auth");

//Get current user profile
router.get("/profile", auth, userController.getCurrentUser);

//Get all users profile
router.get("/", auth, userController.getAllUsers);

//Get user profile by ID
router.get("/:id", auth, userController.getUserById);

//Get followers 
router.get("/:id/followers", auth, userController.getFollowers);

//Get following
router.get("/:id/following", auth, userController.getFollowing);

//Follow a user
router.post("/:id/follow", auth, userController.followUser);

//Unfollow a user
router.post("/:id/unfollow", auth, userController.unfollowUser);

module.exports = router;