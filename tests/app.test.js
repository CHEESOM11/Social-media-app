require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../app');
const User = require('../models/User');

jest.setTimeout(30000);

describe('Auth System: Sign Up', () => {
    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
        await mongoose.connect(process.env.MONGO_URI_TEST);
            console.log('Connected to Test MongoDB');
        }
    });



    afterEach(async () => {
        if (mongoose.connection.readyState === 1) {
            await User.deleteMany({});
        }
    });

    afterAll(async () => {
        if (mongoose.connection.readyState === 1) {
            console.log('Dropping Test Database and closing connection');
        
            await mongoose.connection.dropDatabase();
            await mongoose.connection.close();
            console.log('Test Database deleted and connection closed');
        }
    });

    const mockUser = {
        first_name: 'Test',
        last_name: 'User',
        username: 'testuser',
        email: 'test@example.com',
        password: 'Password123!'
    };

    it('Should successfully register a new user and return a token', async () => {
        const res = await request(app)
            .post('/api/auth/signup')
            .send(mockUser);

        expect(res.statusCode).toBe(201);
        expect(res.body.status).toBe('success');
        expect(res.body).toHaveProperty('token');
        expect(res.body.data.user).toHaveProperty('email', mockUser.email);
    });

    it('Should fail if the email is already registered', async () => {
        await User.create(mockUser);

        const res = await request(app)
            .post('/api/auth/signup')
            .send(mockUser);

        expect(res.statusCode).toBe(400);
        expect(res.body.message).toMatch(/exists/i);
    });
});
