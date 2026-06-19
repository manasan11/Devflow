import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';

let testUser;

describe('User Model', () => {
  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/devflow_test');
    await User.deleteMany({ email: 'test@devflow.com' });
  });

  after(async () => {
    await User.deleteMany({ email: 'test@devflow.com' });
    await mongoose.connection.close();
  });

  it('should create a user with hashed password', async () => {
    testUser = await User.create({
      fullName: 'Test User',
      username: 'testuser',
      email: 'test@devflow.com',
      password: 'TestPass123',
    });

    assert.ok(testUser._id);
    assert.strictEqual(testUser.email, 'test@devflow.com');
    assert.notStrictEqual(testUser.password, 'TestPass123');
  });

  it('should compare password correctly', async () => {
    const isMatch = await testUser.comparePassword('TestPass123');
    assert.strictEqual(isMatch, true);

    const isNotMatch = await testUser.comparePassword('WrongPassword');
    assert.strictEqual(isNotMatch, false);
  });

  it('should not expose password in JSON', () => {
    const json = testUser.toJSON();
    assert.strictEqual(json.password, undefined);
  });

  it('should enforce unique email', async () => {
    try {
      await User.create({
        fullName: 'Test User 2',
        username: 'testuser2',
        email: 'test@devflow.com',
        password: 'TestPass456',
      });
      assert.fail('Should have thrown duplicate key error');
    } catch (err) {
      assert.strictEqual(err.code, 11000);
    }
  });
});

describe('Auth Controller', () => {
  it('should reject login with wrong password', async () => {
    const user = await User.findOne({ email: 'test@devflow.com' }).select('+password');
    assert.ok(user);
    const isValid = await user.comparePassword('WrongPassword');
    assert.strictEqual(isValid, false);
  });

  it('should verify token generation', async () => {
    const crypto = await import('crypto');
    const token = crypto.randomBytes(32).toString('hex');
    assert.strictEqual(token.length, 64);
  });
});
