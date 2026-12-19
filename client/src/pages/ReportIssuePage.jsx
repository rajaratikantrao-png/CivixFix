import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { COMPLAINT_CATEGORIES } from '../constants/issueOptions';
import LoadingSpinner from '../components/LoadingSpinner';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export default function ReportIssuePage() {
  const navigate = useNavigate();
  const { showSuccess, showError } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    category: COMPLAINT_CATEGORIES[0],
    location: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files?.[0];

    if (!file) {
      setImageFile(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageFile(null);
      e.target.value = '';
      const msg = 'Only JPG, PNG, and WEBP images are allowed.';
      setError(msg);
      showError(msg);
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageFile(null);
      e.target.value = '';
      const msg = 'Image size must be 5MB or smaller.';
      setError(msg);
      showError(msg);
      return;
    }

    setImageFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('title', formData.title.trim());
      payload.append('category', formData.category);
      payload.append('location', formData.location.trim());
      payload.append('description', formData.description.trim());
      if (imageFile) {
        payload.append('image', imageFile);
      }

      const { data } = await api.post('/complaints', payload);
      showSuccess(
        `Complaint submitted! Tracking ID: ${data.complaint.trackingId}`
      );
      navigate(`/complaints/${data.complaint._id}`);
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Failed to submit complaint.');
      setError(msg);
      showError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Submit Municipal Complaint</h1>
          <p className="page-subtitle">
            Provide clear location and issue details. You will receive a unique
            tracking ID such as <code>CFX-2026-0001</code>.
          </p>
        </div>
        <Link to="/my-complaints" className="btn btn-secondary btn-sm">
          View My Complaints
        </Link>
      </div>

      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Complaint Title</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g., Deep pothole near Main Market Gate"
              value={formData.title}
              onChange={handleChange}
              minLength={4}
              maxLength={120}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                {COMPLAINT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="location">Location / Landmark</label>
              <input
                id="location"
                name="location"
                type="text"
                placeholder="e.g., Ward 14, Sector 5 Road"
                value={formData.location}
                onChange={handleChange}
                minLength={3}
                maxLength={200}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Detailed Description</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe the issue clearly, including how long it has been occurring and any safety impact..."
              value={formData.description}
              onChange={handleChange}
              minLength={10}
              maxLength={2000}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">Photo Evidence (Optional)</label>
            <input
              id="image"
              name="image"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
            />
            <p className="form-hint">
              Allowed formats: JPG, PNG, WEBP. Maximum size: 5MB.
            </p>
          </div>

          {previewUrl && (
            <div style={{ marginBottom: '1rem' }}>
              <img
                src={previewUrl}
                alt="Selected complaint preview"
                className="complaint-image"
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <LoadingSpinner inline /> Submitting Complaint...
                </>
              ) : (
                'Submit Complaint'
              )}
            </button>
            <Link to="/dashboard" className="btn btn-secondary">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
