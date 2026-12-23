import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import Task from '../models/Task.js';
import User from '../models/User.js';

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.connection.close();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
});

describe('TaskFlow REST API', () => {
  describe('GET /api/health', () => {
    it('reports API health and connected database state', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.database.isConnected).toBe(true);
    });
  });

  describe('POST /api/tasks', () => {
    it('creates a valid task and returns 201', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Design REST API schema',
        description: 'Define Task model with validation and indexes',
        priority: 'High',
        status: 'In Progress',
        dueDate: '2027-01-15',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBeDefined();
      expect(res.body.data.title).toBe('Design REST API schema');
      expect(res.body.data.priority).toBe('High');
      expect(res.body.data.status).toBe('In Progress');
      expect(res.body.data.createdAt).toBeDefined();
      expect(res.body.data.updatedAt).toBeDefined();
    });

    it('rejects missing required title with 400', async () => {
      const res = await request(app).post('/api/tasks').send({
        description: 'Missing title field',
        priority: 'Low',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/title/i);
    });

    it('rejects invalid priority with 400', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Invalid priority test',
        priority: 'Urgent',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/priority/i);
    });

    it('rejects invalid status with 400', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Invalid status test',
        status: 'Archived',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/status/i);
    });

    it('rejects invalid dueDate string with 400', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'Invalid date test',
        dueDate: 'not-a-real-date',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/date/i);
    });

    it('rejects title exceeding 120 characters with 400', async () => {
      const res = await request(app).post('/api/tasks').send({
        title: 'A'.repeat(121),
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/120/);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      await Task.insertMany([
        {
          title: 'Build authentication docs',
          description: 'Document single-user limitation',
          priority: 'Low',
          status: 'Completed',
          dueDate: new Date('2026-12-10'),
        },
        {
          title: 'Integrate Axios client',
          description: 'Configure base URL interceptor',
          priority: 'High',
          status: 'In Progress',
          dueDate: new Date('2027-01-05'),
        },
        {
          title: 'Write unit tests',
          description: 'Cover all CRUD endpoints',
          priority: 'Medium',
          status: 'Pending',
          dueDate: new Date('2026-12-01'),
        },
      ]);
    });

    it('returns paginated tasks with metadata', async () => {
      const res = await request(app).get('/api/tasks?page=1&limit=2');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.pagination.total).toBe(3);
      expect(res.body.pagination.totalPages).toBe(2);
      expect(res.body.pagination.hasNextPage).toBe(true);
    });

    it('filters by search query safely (case-insensitive)', async () => {
      const res = await request(app).get('/api/tasks?search=axios');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Integrate Axios client');
    });

    it('filters by status and priority', async () => {
      const res = await request(app).get('/api/tasks?status=Pending&priority=Medium');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Write unit tests');
    });

    it('sorts logically by priority descending (High > Medium > Low)', async () => {
      const res = await request(app).get('/api/tasks?sortBy=priority&order=desc');
      expect(res.status).toBe(200);
      expect(res.body.data.map((t) => t.priority)).toEqual(['High', 'Medium', 'Low']);
    });

    it('handles invalid status filter query with 400', async () => {
      const res = await request(app).get('/api/tasks?status=Unknown');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('escapes regex metacharacters in search query', async () => {
      const res = await request(app).get('/api/tasks?search=.*(test');
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(0);
    });
  });

  describe('GET /api/tasks/:id', () => {
    it('retrieves a task by valid ID', async () => {
      const created = await Task.create({ title: 'Single task lookup' });
      const res = await request(app).get(`/api/tasks/${created._id}`);
      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Single task lookup');
    });

    it('returns 400 for malformed MongoDB ID', async () => {
      const res = await request(app).get('/api/tasks/not-a-valid-id');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('returns 404 for valid ID that does not exist', async () => {
      const missingId = new mongoose.Types.ObjectId();
      const res = await request(app).get(`/api/tasks/${missingId}`);
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    it('updates an existing task and validates schema', async () => {
      const created = await Task.create({ title: 'Initial title', status: 'Pending' });
      const res = await request(app).put(`/api/tasks/${created._id}`).send({
        title: 'Updated title',
        status: 'Completed',
        priority: 'High',
      });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Updated title');
      expect(res.body.data.status).toBe('Completed');
      expect(res.body.data.priority).toBe('High');
    });

    it('rejects invalid status on update with 400', async () => {
      const created = await Task.create({ title: 'Keep valid status' });
      const res = await request(app).put(`/api/tasks/${created._id}`).send({
        status: 'DoneSoon',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects empty update body with 400', async () => {
      const created = await Task.create({ title: 'No-op update' });
      const res = await request(app).put(`/api/tasks/${created._id}`).send({});
      expect(res.status).toBe(400);
    });

    it('returns 404 when updating a missing task', async () => {
      const missingId = new mongoose.Types.ObjectId();
      const res = await request(app).put(`/api/tasks/${missingId}`).send({
        status: 'Completed',
      });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    it('deletes an existing task', async () => {
      const created = await Task.create({ title: 'Delete me' });
      const res = await request(app).delete(`/api/tasks/${created._id}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);

      const check = await Task.findById(created._id);
      expect(check).toBeNull();
    });

    it('returns 404 when deleting a missing task', async () => {
      const missingId = new mongoose.Types.ObjectId();
      const res = await request(app).delete(`/api/tasks/${missingId}`);
      expect(res.status).toBe(404);
    });

    it('returns 400 for invalid task ID on delete', async () => {
      const res = await request(app).delete('/api/tasks/12345');
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/tasks/stats', () => {
    it('returns zeroed stats when database is empty', async () => {
      const res = await request(app).get('/api/tasks/stats');
      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({
        total: 0,
        pending: 0,
        inProgress: 0,
        completed: 0,
        overdue: 0,
        completionPercentage: 0,
        priorityDistribution: { Low: 0, Medium: 0, High: 0 },
      });
      expect(res.body.data.recentTasks).toEqual([]);
      expect(res.body.data.upcomingDeadlines).toEqual([]);
    });

    it('computes accurate counts, overdue, completion percentage, and priority distribution', async () => {
      const yesterday = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      await Task.insertMany([
        { title: 'Overdue pending', priority: 'High', status: 'Pending', dueDate: yesterday },
        { title: 'Overdue completed', priority: 'Low', status: 'Completed', dueDate: yesterday },
        { title: 'Active task', priority: 'Medium', status: 'In Progress', dueDate: nextWeek },
        { title: 'Future high task', priority: 'High', status: 'Completed', dueDate: nextWeek },
      ]);

      const res = await request(app).get('/api/tasks/stats');
      expect(res.status).toBe(200);
      expect(res.body.data.total).toBe(4);
      expect(res.body.data.pending).toBe(1);
      expect(res.body.data.inProgress).toBe(1);
      expect(res.body.data.completed).toBe(2);
      expect(res.body.data.overdue).toBe(1);
      expect(res.body.data.completionPercentage).toBe(50);
      expect(res.body.data.priorityDistribution).toEqual({
        Low: 1,
        Medium: 1,
        High: 2,
      });
      expect(res.body.data.upcomingDeadlines.every((t) => t.status !== 'Completed')).toBe(true);
    });
  });

  describe('Error handling middleware', () => {
    it('returns 404 for unknown routes', async () => {
      const res = await request(app).get('/api/unknown-route');
      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });

    it('returns 400 for malformed JSON body', async () => {
      const res = await request(app)
        .post('/api/tasks')
        .set('Content-Type', 'application/json')
        .send('{ invalid json');
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Auth API (Register, Login, Profile, Forgot/Reset Password)', () => {
    it('registers a user, logs in, fetches /me, and updates profile', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Sai Kumar',
        email: 'sai@example.com',
        password: 'password123',
        roleTitle: 'Full-Stack Developer',
      });
      expect(regRes.status).toBe(201);
      expect(regRes.body.data.token).toBeDefined();
      expect(regRes.body.data.user.passwordHash).toBeUndefined();

      // Duplicate email rejected with 409
      const dupRes = await request(app).post('/api/auth/register').send({
        name: 'Duplicate',
        email: 'sai@example.com',
        password: 'password123',
      });
      expect(dupRes.status).toBe(409);

      // Login with wrong password fails with 401
      const badLogin = await request(app).post('/api/auth/login').send({
        email: 'sai@example.com',
        password: 'wrongpassword',
      });
      expect(badLogin.status).toBe(401);

      // Login with valid credentials succeeds
      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'sai@example.com',
        password: 'password123',
      });
      expect(loginRes.status).toBe(200);
      const token = loginRes.body.data.token;

      // /me requires auth
      const unauthMe = await request(app).get('/api/auth/me');
      expect(unauthMe.status).toBe(401);

      // /me succeeds with Bearer token
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.data.email).toBe('sai@example.com');

      // Profile update persists in MongoDB
      const profRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Sai K.', roleTitle: 'Lead Intern' });
      expect(profRes.status).toBe(200);
      expect(profRes.body.data.name).toBe('Sai K.');
      expect(profRes.body.data.roleTitle).toBe('Lead Intern');
    });

    it('completes forgot-password -> reset-password -> login with new password', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Reset Tester',
        email: 'reset@example.com',
        password: 'oldPassword1',
      });

      // Unknown email returns 404
      const missingRes = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'nobody@example.com' });
      expect(missingRes.status).toBe(404);

      // Valid email returns 6-digit devResetCode
      const forgotRes = await request(app)
        .post('/api/auth/forgot-password')
        .send({ email: 'reset@example.com' });
      expect(forgotRes.status).toBe(200);
      const code = forgotRes.body.data.devResetCode;
      expect(code).toMatch(/^\d{6}$/);

      // Wrong reset code is rejected
      const badReset = await request(app).post('/api/auth/reset-password').send({
        email: 'reset@example.com',
        resetCode: '000000',
        newPassword: 'newPassword2',
      });
      expect(badReset.status).toBe(400);

      // Valid reset code updates password
      const resetRes = await request(app).post('/api/auth/reset-password').send({
        email: 'reset@example.com',
        resetCode: code,
        newPassword: 'newPassword2',
      });
      expect(resetRes.status).toBe(200);

      // Old password no longer works
      const oldLogin = await request(app).post('/api/auth/login').send({
        email: 'reset@example.com',
        password: 'oldPassword1',
      });
      expect(oldLogin.status).toBe(401);

      // New password works
      const newLogin = await request(app).post('/api/auth/login').send({
        email: 'reset@example.com',
        password: 'newPassword2',
      });
      expect(newLogin.status).toBe(200);
    });

    it('isolates owned tasks between different user accounts', async () => {
      const user1 = await request(app).post('/api/auth/register').send({
        name: 'Alice',
        email: 'alice@example.com',
        password: 'password123',
      });
      const user2 = await request(app).post('/api/auth/register').send({
        name: 'Bob',
        email: 'bob@example.com',
        password: 'password123',
      });
      const t1 = user1.body.data.token;
      const t2 = user2.body.data.token;

      const created = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${t1}`)
        .send({ title: 'Alice private task' });
      expect(created.status).toBe(201);
      const taskId = created.body.data._id;

      // Bob cannot see Alice's task in list or access by ID
      const bobList = await request(app)
        .get('/api/tasks')
        .set('Authorization', `Bearer ${t2}`);
      expect(bobList.body.data).toHaveLength(0);

      const bobGet = await request(app)
        .get(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${t2}`);
      expect(bobGet.status).toBe(403);
    });

    it('logs in as guest recruiter and seeds sample mock tasks only once', async () => {
      const firstGuest = await request(app).post('/api/auth/guest');
      expect(firstGuest.status).toBe(200);
      expect(firstGuest.body.data.token).toBeDefined();
      expect(firstGuest.body.data.user.email).toBe('guest@taskflow.demo');
      expect(firstGuest.body.data.user.isGuest).toBe(true);

      const guestToken = firstGuest.body.data.token;
      const tasksAfterFirst = await request(app)
        .get('/api/tasks?limit=20')
        .set('Authorization', `Bearer ${guestToken}`);
      expect(tasksAfterFirst.status).toBe(200);
      expect(tasksAfterFirst.body.data).toHaveLength(6);

      // Calling guest login again does not duplicate seeded tasks
      const secondGuest = await request(app).post('/api/auth/guest');
      expect(secondGuest.status).toBe(200);
      const tasksAfterSecond = await request(app)
        .get('/api/tasks?limit=20')
        .set('Authorization', `Bearer ${secondGuest.body.data.token}`);
      expect(tasksAfterSecond.body.data).toHaveLength(6);
    });
  });
});
