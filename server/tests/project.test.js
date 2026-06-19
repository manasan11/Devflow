import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Project from '../models/Project.js';

let testUser;
let testProject;

describe('Project Model', () => {
  before(async () => {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/devflow_test');
    testUser = await User.create({
      fullName: 'Project Tester',
      username: `projtester_${Date.now()}`,
      email: `projtest_${Date.now()}@devflow.com`,
      password: 'TestPass123',
    });
  });

  after(async () => {
    await Project.deleteMany({ _id: testProject?._id });
    await User.deleteMany({ _id: testUser?._id });
    await mongoose.connection.close();
  });

  it('should create a project', async () => {
    testProject = await Project.create({
      name: 'Test Project',
      description: 'A test project',
      priority: 'high',
      createdBy: testUser._id,
      members: [{ user: testUser._id, role: 'owner' }],
    });

    assert.ok(testProject._id);
    assert.strictEqual(testProject.name, 'Test Project');
    assert.strictEqual(testProject.members.length, 1);
    assert.strictEqual(testProject.members[0].role, 'owner');
  });

  it('should add a member', async () => {
    testProject.members.push({ user: testUser._id, role: 'developer' });
    await testProject.save();

    assert.strictEqual(testProject.members.length, 2);
  });

  it('should validate required name', async () => {
    try {
      await Project.create({ createdBy: testUser._id });
      assert.fail('Should have thrown validation error');
    } catch (err) {
      assert.ok(err.errors?.name);
    }
  });
});
