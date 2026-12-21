import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from '../app.js';
import User from '../models/User.js';
import Complaint from '../models/Complaint.js';
import { UPLOADS_DIR } from '../middleware/uploadMiddleware.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  return { status: response.status, data };
}

async function runTests() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  if (!mongoUri) {
    console.error('[Test] MONGODB_URI is required in server/.env to run tests.');
    process.exit(1);
  }

  if (!process.env.JWT_SECRET?.trim()) {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  }

  await mongoose.connect(mongoUri);

  const server = app.listen(0);
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const runTag = crypto.randomUUID().slice(0, 8);
  const createdUserIds = [];
  const createdComplaintIds = [];
  const uploadedPaths = [];

  try {
    const rootRes = await requestJson(`${baseUrl}/`);
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.data.success, true);
    assert.equal(rootRes.data.message, 'CiviXFix Backend API is running');
    assert.equal(rootRes.data.status, 'healthy');

    const healthRes = await requestJson(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.data.success, true);
    assert.equal(healthRes.data.message, 'CiviXFix API is healthy');
    assert.equal(healthRes.data.database, 'connected');

    const citizenOneCreds = {
      name: 'Test Citizen One',
      email: `citizen1-${runTag}@example.com`,
      password: `Pass-${runTag}-1`,
    };
    const citizenTwoCreds = {
      name: 'Test Citizen Two',
      email: `citizen2-${runTag}@example.com`,
      password: `Pass-${runTag}-2`,
    };

    const regOne = await requestJson(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...citizenOneCreds, role: 'admin' }),
    });
    assert.equal(regOne.status, 201);
    assert.equal(regOne.data.user.role, 'citizen');
    assert.equal(regOne.data.user.password, undefined);
    createdUserIds.push(regOne.data.user.id);

    const regTwo = await requestJson(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(citizenTwoCreds),
    });
    assert.equal(regTwo.status, 201);
    createdUserIds.push(regTwo.data.user.id);

    const adminEmail = `admin-${runTag}@example.com`;
    const adminPassword = `AdminPass-${runTag}`;
    const adminDoc = await User.create({
      name: 'Test Municipal Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    createdUserIds.push(adminDoc._id);

    const adminLogin = await requestJson(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword }),
    });
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.data.user.role, 'admin');

    const tokenOne = regOne.data.token;
    const tokenTwo = regTwo.data.token;
    const adminToken = adminLogin.data.token;

    // 1. Create complaint (with spoofed citizenId ignored + optional PNG image)
    const formData = new FormData();
    formData.append('title', `Broken street light ${runTag}`);
    formData.append(
      'description',
      'Street light near Park Road junction has been out for three days.'
    );
    formData.append('category', 'Street Light');
    formData.append('location', `Park Road ${runTag}`);
    formData.append('citizenId', regTwo.data.user.id);
    formData.append(
      'image',
      new Blob([PNG_1X1], { type: 'image/png' }),
      'streetlight.png'
    );

    const createdRes = await requestJson(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenOne}` },
      body: formData,
    });
    assert.equal(createdRes.status, 201);
    const created = createdRes.data.complaint;
    createdComplaintIds.push(created._id);
    if (created.image) {
      uploadedPaths.push(path.join(UPLOADS_DIR, path.basename(created.image)));
    }
    assert.match(created.trackingId, /^CFX-\d{4}-\d{4,}$/);
    assert.equal(created.citizenId._id, regOne.data.user.id);
    assert.equal(created.status, 'Pending');
    assert.ok(created.image.startsWith('/uploads/'));

    // Reject invalid file type via Multer filter
    const badFileForm = new FormData();
    badFileForm.append('title', `Invalid file test ${runTag}`);
    badFileForm.append('description', 'Testing invalid file extension rejection.');
    badFileForm.append('category', 'Garbage');
    badFileForm.append('location', 'Market Street');
    badFileForm.append(
      'image',
      new Blob(['plain text'], { type: 'text/plain' }),
      'notes.txt'
    );
    const badFileRes = await requestJson(`${baseUrl}/api/complaints`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenOne}` },
      body: badFileForm,
    });
    assert.equal(badFileRes.status, 400);

    // 2. Get complaints of logged-in citizen with search & category/status filters
    const myRes = await requestJson(
      `${baseUrl}/api/complaints/my?category=${encodeURIComponent(
        'Street Light'
      )}&status=Pending&search=${encodeURIComponent(runTag)}`,
      { headers: { Authorization: `Bearer ${tokenOne}` } }
    );
    assert.equal(myRes.status, 200);
    assert.equal(myRes.data.count, 1);

    const myTwoRes = await requestJson(`${baseUrl}/api/complaints/my`, {
      headers: { Authorization: `Bearer ${tokenTwo}` },
    });
    assert.equal(myTwoRes.status, 200);
    assert.equal(myTwoRes.data.count, 0);

    // 3. Get complaint by tracking ID (owner allowed, other citizen blocked)
    const trackOwnerRes = await requestJson(
      `${baseUrl}/api/complaints/track/${created.trackingId}`,
      { headers: { Authorization: `Bearer ${tokenOne}` } }
    );
    assert.equal(trackOwnerRes.status, 200);
    assert.equal(trackOwnerRes.data.complaint._id, created._id);

    const trackOtherRes = await requestJson(
      `${baseUrl}/api/complaints/track/${created.trackingId}`,
      { headers: { Authorization: `Bearer ${tokenTwo}` } }
    );
    assert.equal(trackOtherRes.status, 403);

    // 4. Get complaint details (owner allowed, other citizen blocked)
    const detailOtherRes = await requestJson(
      `${baseUrl}/api/complaints/${created._id}`,
      { headers: { Authorization: `Bearer ${tokenTwo}` } }
    );
    assert.equal(detailOtherRes.status, 403);

    // 5. Get all complaints (citizen blocked, admin allowed)
    const allCitizenRes = await requestJson(`${baseUrl}/api/complaints`, {
      headers: { Authorization: `Bearer ${tokenOne}` },
    });
    assert.equal(allCitizenRes.status, 403);

    const allAdminRes = await requestJson(
      `${baseUrl}/api/complaints?search=${encodeURIComponent(created.trackingId)}`,
      { headers: { Authorization: `Bearer ${adminToken}` } }
    );
    assert.equal(allAdminRes.status, 200);
    assert.equal(allAdminRes.data.count, 1);

    // 6. Update status (citizen blocked, admin allowed)
    const statusCitizenRes = await requestJson(
      `${baseUrl}/api/complaints/${created._id}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${tokenOne}`,
        },
        body: JSON.stringify({ status: 'Resolved' }),
      }
    );
    assert.equal(statusCitizenRes.status, 403);

    const statusAdminRes = await requestJson(
      `${baseUrl}/api/complaints/${created._id}/status`,
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          status: 'In Progress',
          adminNotes: 'Electrical crew dispatched.',
        }),
      }
    );
    assert.equal(statusAdminRes.status, 200);
    assert.equal(statusAdminRes.data.complaint.status, 'In Progress');

    // 7. Public read-only dashboard endpoints (accessible without login, no PII leaked)
    const publicOverviewRes = await requestJson(
      `${baseUrl}/api/complaints/public/overview?granularity=daily`
    );
    assert.equal(publicOverviewRes.status, 200);
    assert.ok(publicOverviewRes.data.stats.totalComplaints >= 1);
    assert.ok(Array.isArray(publicOverviewRes.data.byCategory));
    assert.ok(Array.isArray(publicOverviewRes.data.byStatus));
    assert.ok(Array.isArray(publicOverviewRes.data.trends));

    const publicRecentRes = await requestJson(
      `${baseUrl}/api/complaints/public/recent?search=${encodeURIComponent(
        created.trackingId
      )}`
    );
    assert.equal(publicRecentRes.status, 200);
    assert.equal(publicRecentRes.data.complaints.length, 1);
    assert.equal(publicRecentRes.data.complaints[0].trackingId, created.trackingId);
    assert.equal(publicRecentRes.data.complaints[0].citizenId, undefined);

    const publicTrackRes = await requestJson(
      `${baseUrl}/api/complaints/public/track/${created.trackingId}`
    );
    assert.equal(publicTrackRes.status, 200);
    assert.equal(publicTrackRes.data.complaint.trackingId, created.trackingId);
    assert.equal(publicTrackRes.data.complaint.status, 'In Progress');
    assert.equal(publicTrackRes.data.complaint.citizenId, undefined);

    console.log('[Test] All complaint API and authorization checks passed.');
  } finally {
    if (createdComplaintIds.length > 0) {
      await Complaint.deleteMany({ _id: { $in: createdComplaintIds } }).catch(
        () => {}
      );
    }
    if (createdUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: createdUserIds } }).catch(() => {});
    }
    for (const filePath of uploadedPaths) {
      await fs.unlink(filePath).catch(() => {});
    }
    await new Promise((resolve) => server.close(resolve));
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

runTests().catch((error) => {
  console.error('[Test] Failed:', error);
  process.exit(1);
});
