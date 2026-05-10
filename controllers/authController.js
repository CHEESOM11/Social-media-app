const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

//Generate JWT Token
const generateToken = (id) => {
    return jwt.sign(
        {id},
        process.env.JWT_SECRET,
        {expiresIn: '1h'} //Expires after 1 hour
    );
};


// Sign up 
exports.signup = async (req, res) => {
    try {
        const { first_name, last_name, username, email, password } = req.body;
        
        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            return res.status(400).json({message:'User already exists'});
        }

        // Create user (password will be hashed by the model pre-save hook)
        const user = await User.create({ first_name, last_name, username, email, password });
        // Generate JWT Token
        const token = generateToken(user._id);
        res.status(201).json({
            status: 'success',
            message: "User created successfully",
            token,
            data: { 
                user:{
                    id: user._id,    
                    first_name: user.first_name,
                    last_name: user.last_name,
                    username: user.username,
                    email: user.email
                }
                
            }
        });
    } catch (error) {
        res.status(400).json({ status: 'Failed', message: error.message });
    }
};


// Sign in or LOGIN
exports.login = async (req, res) => {
    try{
        const { email, password } = req.body;
        //Find user
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({
                message: "Invalid email"
            });
        }

        //Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Incorrect Password"
            });
        }

        //If everything is fine, token generates
        const token = generateToken(user._id);

        res.status(200).json({
            message: "Login successful",
            token,
            data: { 
                user:{
                    id: user._id,    
                    username: user.username,
                    email: user.email
                }
            }
        });

    } catch (error) {
        res.status(500).json({
            status:  'Error', message: error.message
        });
    }
};