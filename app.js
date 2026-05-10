const express = require('express');
const path = require('path');
const Post = require('./models/Post');
const User = require('./models/User');
const auth = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'views')));
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.get('/', (req, res) => res.render('index'));
app.get('/login', (req, res) => res.render('login'));
app.get('/register', (req, res) => res.render('register'));

app.get('/feed', auth, async (req, res) => {
    try {
        const posts = await Post.find({ state: 'published' }).populate('author', 'username').sort({ timestamp: -1 });
        res.render('feed', { posts });
    } catch (err) {
        res.status(500).send('Error loading feed');
    }
});

app.get('/profile', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('username');
        const userPosts = await Post.find({ author: req.user._id, state: 'published' }).sort({ timestamp: -1 });
        res.render('profile', { user, userPosts });
    } catch (err) {
        res.status(500).send('Error loading profile');
    }
});

app.use('/api/auth',require('./routes/auth'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/users', require('./routes/users'));

module.exports = app;