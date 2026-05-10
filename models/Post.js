const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
    title: { type: String },
    content: { type: String, required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tags: [String],
    state: { type: String, enum: ['draft', 'published'], default: 'draft' },
    like_count: { type: Number, default: 0 },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // To prevent double-likes
    comment_count: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now }
});

// Indexing for search requirements
postSchema.index({ title: 'text', tags: 'text' });

module.exports = mongoose.model('Post', postSchema);