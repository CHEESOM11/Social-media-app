const express = require("express");
const router = express.Router();
const postController = require("../controllers/postController");
const authMiddleware = require("../middleware/auth");

//Create a post(Starts as a draft)
router.post("/", authMiddleware, postController.createPost);

// To publish a post, changing its state from 'draft' to 'published'
router.patch("/:id/publish", authMiddleware, postController.publishPost);

// Get all posts
router.get("/", postController.getPosts);

// Get a single post 
router.get("/:id", postController.getPostById);

// Update a post(only by the author)
router.put("/:id", authMiddleware, postController.updatePost);

// Delete a post(only by the author)
router.delete("/:id", authMiddleware, postController.deletePost);

// Like a post
router.post("/:id/like", authMiddleware, postController.likePost);

// Unlike a post
router.post("/:id/unlike", authMiddleware, postController.unlikePost);

module.exports = router;