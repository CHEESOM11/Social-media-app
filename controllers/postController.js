const Post = require('../models/Post');

// Create a new post 
exports.createPost = async (req, res) => {
    try{
        const {title, content, tags} = req.body;
        const post = await Post.create({
            title,
            content,
            tags,
            author: req.user.id,
            state: 'published' // Directly publish for simplicity
        });
        res.status(201).json(post);
    }catch (err) {
        res.status(400).json({message: "Try Again"});
    }
};

// To publish a post, changing its state from 'draft' to 'published'
exports.publishPost = async (req, res) => {
    const post = await Post.findById({ _id: req.params.id });
    post.state = 'published';
    await post.save();
    res.json(post);
};

// To get all posts with pagination
exports.getPosts = async (req, res) => {
    const { 
        page = 1, 
        limit = 20,
        state = 'published', 
        author, 
        title,
        tags, 
        orderBy = 'timestamp', 
        sortOrder = 'desc'
    } = req.query;

    const query = { state };

    //For logged in users, they can see their own drafts
    if (req.user) {
        query.$or = [
            { state: 'published' },
            { author: req.user.id, state: 'draft' }
        ];
    }
    if (author) {
        query.author = author;
    }
    if (title) {
        query.title = { $regex: title, $options: 'i' };
    }
    if (tags) {
        query.tags = { $in: tags.split(',') };
    }

    const sortOptions = {};
    sortOptions[orderBy] = sortOrder === 'desc' ? 1 : -1;
    
    const posts = await Post.find(query)
        .populate('author', 'username')
        .sort(sortOptions)
        .skip((page - 1) * limit)
        .limit(parseInt(limit));
    res.json(posts);    
};

// Get a single post by ID
exports.getPostById = async (req, res) => {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    if (!post) {
        return res.status(404).json({ message: 'Post not found' });
    }
    res.json(post);
};

// To update a post, allowing only the author to change it
exports.updatePost = async (req, res) => {
    const post = await Post.findById({ _id: req.params.id });
    if (!post) {
        return res.status(404).json({ message: 'Post not found' });
    }
    if (post.author.toString() !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
    }
    const { title, content, tags, state } = req.body;
    if (title !== undefined) post.title = title;
    if (content !== undefined) post.content = content;
    if (tags !== undefined) post.tags = tags;
    if (state !== undefined) post.state = state;
    await post.save();
    res.json({ post, message: "Post updated" });
};

// To delete a post, allowing only the author to delete it
exports.deletePost = async (req, res) => {
    const post = await Post.findById({ _id: req.params.id });
    if (post.author.toString() !== req.user.id) {
        return res.status(403).json({ message: "Unauthorized" });
    }
    await post.remove();
    res.json({ post, message: "Post deleted" });
};

//To like a post, allowing users to like a post only once
exports.likePost = async (req, res) => {
    const post = await Post.findById({ _id: req.params.id });
    if (post.likes.includes(req.user.id)) {
        return res.status(400).json({ message: "You have already liked this post" });
    }
    post.likes.push(req.user.id);
    post.like_count += 1;
    await post.save();
    res.json(post);
};

// To unlike a post, allowing users to unlike a post only if they have liked it before
exports.unlikePost = async (req, res) => {
    const post = await Post.findById({ _id: req.params.id });
    if (!post.likes.includes(req.user.id)) {
        return res.status(400).json({ message: "You have not liked this post" });
    }
    post.likes = post.likes.filter((id) => id.toString() !== req.user.id);
    post.like_count -= 1;
    await post.save();
    res.json(post);
};
