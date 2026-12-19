import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

async function seedAdmin() {
  const mongoUri = process.env.MONGODB_URI?.trim();
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || 'Municipal Admin';

  if (!mongoUri) {
    console.error('[Seed] MONGODB_URI is required to seed an admin account.');
    process.exit(1);
  }

  if (!adminEmail || !adminPassword) {
    console.error(
      '[Seed] ADMIN_EMAIL and ADMIN_PASSWORD environment variables are required.'
    );
    process.exit(1);
  }

  if (!EMAIL_REGEX.test(adminEmail)) {
    console.error('[Seed] ADMIN_EMAIL must be a valid email address.');
    process.exit(1);
  }

  if (adminPassword.length < 6) {
    console.error('[Seed] ADMIN_PASSWORD must be at least 6 characters.');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);

    const existingUser = await User.findOne({ email: adminEmail });

    if (existingUser) {
      if (existingUser.role === 'admin') {
        console.log(`[Seed] Admin account already exists: ${existingUser.email}`);
        return;
      }

      existingUser.role = 'admin';
      await existingUser.save();
      console.log(
        `[Seed] Promoted existing user to admin role: ${existingUser.email}`
      );
      return;
    }

    const adminUser = await User.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });

    console.log(`[Seed] Created admin account: ${adminUser.email}`);
  } catch (error) {
    console.error(`[Seed] Failed to seed admin user: ${error.message}`);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedAdmin();
