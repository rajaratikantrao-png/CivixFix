import fs from 'node:fs/promises';
import path from 'node:path';
import Complaint, {
  COMPLAINT_CATEGORIES,
  COMPLAINT_STATUSES,
} from '../models/Complaint.js';
import Counter from '../models/Counter.js';
import { UPLOADS_DIR } from '../middleware/uploadMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import createHttpError from '../utils/createHttpError.js';
import toTrimmedString from '../utils/toTrimmedString.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function cleanupUploadedFile(filePath) {
  if (!filePath) return;
  await fs.unlink(filePath).catch(() => {});
}

async function generateTrackingId() {
  const year = new Date().getFullYear();
  const counter = await Counter.findOneAndUpdate(
    { _id: `complaint-${year}` },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `CFX-${year}-${String(counter.seq).padStart(4, '0')}`;
}

function buildComplaintFilter(query, baseFilter = {}) {
  const { status, category, search } = query;
  const filter = { ...baseFilter };

  if (status && status !== 'All') {
    if (!COMPLAINT_STATUSES.includes(status)) {
      throw createHttpError(400, 'Invalid complaint status filter.');
    }
    filter.status = status;
  }

  if (category && category !== 'All') {
    if (!COMPLAINT_CATEGORIES.includes(category)) {
      throw createHttpError(400, 'Invalid complaint category filter.');
    }
    filter.category = category;
  }

  const searchTerm = toTrimmedString(search);
  if (searchTerm) {
    const safeRegex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { trackingId: safeRegex },
      { title: safeRegex },
      { location: safeRegex },
    ];
  }

  return filter;
}

function ensureOwnerOrAdmin(complaint, user) {
  const isAdmin = user.role === 'admin';
  const ownerId =
    complaint.citizenId?._id?.toString() || complaint.citizenId?.toString();
  const isOwner = ownerId === user._id.toString();

  if (!isAdmin && !isOwner) {
    throw createHttpError(
      403,
      'Access denied. You can only view your own complaints.'
    );
  }
}

export const createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, location } = req.body || {};

  try {
    const trimmedTitle = toTrimmedString(title);
    const trimmedDescription = toTrimmedString(description);
    const trimmedCategory = toTrimmedString(category);
    const trimmedLocation = toTrimmedString(location);

    if (
      !trimmedTitle ||
      !trimmedDescription ||
      !trimmedCategory ||
      !trimmedLocation
    ) {
      throw createHttpError(
        400,
        'Title, description, category, and location are required.'
      );
    }

    if (trimmedTitle.length < 4 || trimmedTitle.length > 120) {
      throw createHttpError(400, 'Title must be between 4 and 120 characters.');
    }

    if (trimmedDescription.length < 10 || trimmedDescription.length > 2000) {
      throw createHttpError(
        400,
        'Description must be between 10 and 2000 characters.'
      );
    }

    if (trimmedLocation.length < 3 || trimmedLocation.length > 200) {
      throw createHttpError(
        400,
        'Location must be between 3 and 200 characters.'
      );
    }

    if (!COMPLAINT_CATEGORIES.includes(trimmedCategory)) {
      throw createHttpError(400, 'Invalid complaint category.');
    }

    const trackingId = await generateTrackingId();
    const imagePath = req.file ? `/uploads/${req.file.filename}` : '';

    const complaint = await Complaint.create({
      trackingId,
      title: trimmedTitle,
      description: trimmedDescription,
      category: trimmedCategory,
      location: trimmedLocation,
      image: imagePath,
      citizenId: req.user._id,
    });

    await complaint.populate('citizenId', 'name email role');

    res.status(201).json({
      success: true,
      complaint,
    });
  } catch (error) {
    await cleanupUploadedFile(req.file?.path);
    throw error;
  }
});

export const getMyComplaints = asyncHandler(async (req, res) => {
  const filter = buildComplaintFilter(req.query, { citizenId: req.user._id });

  const complaints = await Complaint.find(filter)
    .populate('citizenId', 'name email role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: complaints.length,
    complaints,
  });
});

export const getComplaintByTrackingId = asyncHandler(async (req, res) => {
  const trackingId = req.params.trackingId?.trim().toUpperCase();

  if (!trackingId) {
    throw createHttpError(400, 'Tracking ID is required.');
  }

  const complaint = await Complaint.findOne({ trackingId }).populate(
    'citizenId',
    'name email role'
  );

  if (!complaint) {
    throw createHttpError(404, `No complaint found with tracking ID ${trackingId}.`);
  }

  ensureOwnerOrAdmin(complaint, req.user);

  res.status(200).json({
    success: true,
    complaint,
  });
});

export const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id).populate(
    'citizenId',
    'name email role'
  );

  if (!complaint) {
    throw createHttpError(404, 'Complaint not found.');
  }

  ensureOwnerOrAdmin(complaint, req.user);

  res.status(200).json({
    success: true,
    complaint,
  });
});

export const getAllComplaints = asyncHandler(async (req, res) => {
  const filter = buildComplaintFilter(req.query);

  const complaints = await Complaint.find(filter)
    .populate('citizenId', 'name email role')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: complaints.length,
    meta: {
      categories: COMPLAINT_CATEGORIES,
      statuses: COMPLAINT_STATUSES,
    },
    complaints,
  });
});

export const updateComplaintStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body || {};

  if (status === undefined && adminNotes === undefined) {
    throw createHttpError(
      400,
      'Provide a valid status or adminNotes to update.'
    );
  }

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw createHttpError(404, 'Complaint not found.');
  }

  if (status !== undefined) {
    if (typeof status !== 'string' || !COMPLAINT_STATUSES.includes(status)) {
      throw createHttpError(400, 'Invalid complaint status.');
    }
    complaint.status = status;
  }

  if (adminNotes !== undefined) {
    if (typeof adminNotes !== 'string') {
      throw createHttpError(400, 'Admin notes must be a string.');
    }
    const trimmedNotes = adminNotes.trim();
    if (trimmedNotes.length > 500) {
      throw createHttpError(400, 'Admin notes cannot exceed 500 characters.');
    }
    complaint.adminNotes = trimmedNotes;
  }

  await complaint.save();
  await complaint.populate('citizenId', 'name email role');

  res.status(200).json({
    success: true,
    complaint,
  });
});

export const deleteComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) {
    throw createHttpError(404, 'Complaint not found.');
  }

  const isOwner = complaint.citizenId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isAdmin && (!isOwner || complaint.status !== 'Pending')) {
    throw createHttpError(
      403,
      'You can only delete your own complaint while its status is Pending.'
    );
  }

  const localImagePath = complaint.image?.startsWith('/uploads/')
    ? path.join(UPLOADS_DIR, path.basename(complaint.image))
    : null;

  await complaint.deleteOne();
  await cleanupUploadedFile(localImagePath);

  res.status(200).json({
    success: true,
    message: 'Complaint deleted successfully.',
  });
});

export const getPublicOverview = asyncHandler(async (req, res) => {
  const granularity = req.query.granularity === 'monthly' ? 'monthly' : 'daily';
  const dateFormat = granularity === 'monthly' ? '%Y-%m' : '%Y-%m-%d';

  const [statusGroups, categoryGroups, trendGroups] = await Promise.all([
    Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Complaint.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const statusMap = {};
  statusGroups.forEach((entry) => {
    statusMap[entry._id] = entry.count;
  });

  const categoryMap = {};
  categoryGroups.forEach((entry) => {
    categoryMap[entry._id] = entry.count;
  });

  const pendingComplaints = statusMap.Pending || 0;
  const inProgressComplaints = statusMap['In Progress'] || 0;
  const resolvedComplaints = statusMap.Resolved || 0;
  const rejectedComplaints = statusMap.Rejected || 0;
  const totalComplaints =
    pendingComplaints +
    inProgressComplaints +
    resolvedComplaints +
    rejectedComplaints;
  const unresolvedComplaints = totalComplaints - resolvedComplaints;
  const resolutionRate =
    totalComplaints > 0
      ? Number(((resolvedComplaints / totalComplaints) * 100).toFixed(1))
      : 0;

  const byStatus = COMPLAINT_STATUSES.map((name) => ({
    name,
    value: statusMap[name] || 0,
  }));

  const byCategory = COMPLAINT_CATEGORIES.map((category) => ({
    category,
    count: categoryMap[category] || 0,
  }));

  const resolvedVsUnresolved = [
    { name: 'Resolved', value: resolvedComplaints },
    { name: 'Unresolved', value: unresolvedComplaints },
  ];

  const trendLimit = granularity === 'monthly' ? 12 : 30;
  const trends = trendGroups.slice(-trendLimit).map((entry) => ({
    date: entry._id,
    count: entry.count,
  }));

  res.status(200).json({
    success: true,
    granularity,
    stats: {
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      rejectedComplaints,
      unresolvedComplaints,
      resolutionRate,
    },
    byStatus,
    byCategory,
    resolvedVsUnresolved,
    trends,
  });
});

export const getPublicComplaints = asyncHandler(async (req, res) => {
  const filter = buildComplaintFilter(req.query);
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));

  const [total, complaints] = await Promise.all([
    Complaint.countDocuments(filter),
    Complaint.find(filter)
      .select('trackingId title category location status createdAt updatedAt -_id')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    total,
    page,
    limit,
    totalPages,
    hasMore: page < totalPages,
    complaints,
  });
});

export const getPublicComplaintByTrackingId = asyncHandler(async (req, res) => {
  const trackingId = req.params.trackingId?.trim().toUpperCase();

  if (!trackingId) {
    throw createHttpError(400, 'Tracking ID is required.');
  }

  const complaint = await Complaint.findOne({ trackingId }).select(
    'trackingId title category location status adminNotes createdAt updatedAt -_id'
  );

  if (!complaint) {
    throw createHttpError(
      404,
      `No complaint found with tracking ID ${trackingId}.`
    );
  }

  res.status(200).json({
    success: true,
    complaint,
  });
});
