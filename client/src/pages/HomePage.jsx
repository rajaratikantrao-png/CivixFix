import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getDefaultRouteForRole } from '../utils/authRedirect';
import StatCard from '../components/StatCard';
import LoadingSpinner from '../components/LoadingSpinner';
import PublicAnalyticsCharts from '../components/PublicAnalyticsCharts';
import PublicCategoryGrid from '../components/PublicCategoryGrid';
import PublicComplaintsSection from '../components/PublicComplaintsSection';
import PublicTrackingSection from '../components/PublicTrackingSection';
import {
  ActivityIcon,
  CheckCircleIcon,
  ClipboardIcon,
  ClockIcon,
  TrendingUpIcon,
  WrenchIcon,
} from '../components/Icons';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();

  const [overview, setOverview] = useState(null);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [overviewError, setOverviewError] = useState('');
  const [granularity, setGranularity] = useState('daily');

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [trackSelection, setTrackSelection] = useState(null);

  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [checkingHealth, setCheckingHealth] = useState(true);

  const loadOverview = useCallback(async (selectedGranularity = granularity) => {
    setLoadingOverview(true);
    setOverviewError('');
    try {
      const { data } = await api.get('/complaints/public/overview', {
        params: { granularity: selectedGranularity },
      });
      setOverview(data);
    } catch (error) {
      setOverviewError(
        getApiErrorMessage(error, 'Unable to load public complaint statistics.')
      );
    } finally {
      setLoadingOverview(false);
    }
  }, [granularity]);

  const checkHealth = useCallback(async () => {
    setCheckingHealth(true);
    setHealthError('');
    try {
      const { data } = await api.get('/health');
      setHealth(data);
    } catch (error) {
      setHealth(null);
      setHealthError(
        getApiErrorMessage(error, 'Unable to reach CivixFix API server.')
      );
    } finally {
      setCheckingHealth(false);
    }
  }, []);

  useEffect(() => {
    loadOverview(granularity);
  }, [loadOverview, granularity]);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const handleTrackSelect = (trackingId) => {
    setTrackSelection({ trackingId, key: Date.now() });
    const el = document.getElementById('track-complaint');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategoryCardSelect = (category) => {
    setCategoryFilter(category);
    const el = document.getElementById('public-complaints');
    if (el && category !== 'All') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const dashboardRoute = getDefaultRouteForRole(user?.role);
  const stats = overview?.stats || {
    totalComplaints: 0,
    pendingComplaints: 0,
    inProgressComplaints: 0,
    resolvedComplaints: 0,
    resolutionRate: 0,
  };

  return (
    <div className="public-dashboard">
      {/* Hero Header */}
      <section className="hero-banner">
        <span className="hero-eyebrow">Public Municipal Transparency Portal</span>
        <h1>CivixFix — Municipal Complaint &amp; Resolution Dashboard</h1>
        <p>
          Real-time civic issue monitoring across roads, water supply,
          sanitation, street lights, and drainage. View public analytics, browse
          recent complaints, and track complaint status without logging in.
        </p>

        <div className="hero-actions">
          {isAuthenticated ? (
            <>
              <Link to={dashboardRoute} className="btn btn-hero-light">
                Open {user?.role === 'admin' ? 'Admin' : 'Citizen'} Dashboard
              </Link>
              {user?.role !== 'admin' && (
                <Link to="/submit-complaint" className="btn btn-hero-outline">
                  + Submit Complaint
                </Link>
              )}
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-hero-light">
                Submit a Complaint
              </Link>
              <a href="#track-complaint" className="btn btn-hero-outline">
                Track Your Complaint
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => loadOverview(granularity)}
            className="btn btn-hero-outline"
            disabled={loadingOverview}
          >
            {loadingOverview ? 'Refreshing...' : 'Refresh Metrics'}
          </button>
        </div>
      </section>

      {/* 1. Public Dashboard Overview */}
      <section className="dashboard-section">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title-lg">Public Dashboard Overview</h2>
            <p className="page-subtitle">
              Live municipal metrics aggregated directly from MongoDB.
            </p>
          </div>
        </div>

        {overviewError && <div className="alert alert-error">{overviewError}</div>}

        <div className="stats-grid-5">
          <StatCard
            label="Total Complaints"
            value={!overview ? '—' : stats.totalComplaints}
            helper="All recorded issues"
            icon={<ClipboardIcon size={18} />}
          />
          <StatCard
            label="Pending"
            value={!overview ? '—' : stats.pendingComplaints}
            variant="warning"
            helper="Awaiting assignment"
            icon={<ClockIcon size={18} />}
          />
          <StatCard
            label="In Progress"
            value={!overview ? '—' : stats.inProgressComplaints}
            variant="info"
            helper="Active field work"
            icon={<WrenchIcon size={18} />}
          />
          <StatCard
            label="Resolved"
            value={!overview ? '—' : stats.resolvedComplaints}
            variant="success"
            helper="Issues closed"
            icon={<CheckCircleIcon size={18} />}
          />
          <StatCard
            label="Resolution Rate"
            value={!overview ? '—' : `${stats.resolutionRate}%`}
            helper="Resolved share"
            icon={<TrendingUpIcon size={18} />}
          />
        </div>
      </section>

      {/* 2. Complaint Analytics & Graphs */}
      <section className="dashboard-section">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title-lg">Complaint Analytics &amp; Trends</h2>
            <p className="page-subtitle">
              Interactive status distribution, category volume, and submission
              trends.
            </p>
          </div>
        </div>

        <PublicAnalyticsCharts
          overview={overview}
          loading={loadingOverview}
          granularity={granularity}
          onGranularityChange={setGranularity}
        />
      </section>

      {/* 4. Category-Wise Complaint Overview */}
      <section className="dashboard-section">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title-lg">Category-Wise Overview</h2>
            <p className="page-subtitle">
              Click any category card to filter the public complaint table
              below.
            </p>
          </div>
          {categoryFilter !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setCategoryFilter('All')}
            >
              Show All Categories
            </button>
          )}
        </div>

        {overview && (
          <PublicCategoryGrid
            byCategory={overview.byCategory}
            totalComplaints={stats.totalComplaints}
            activeCategory={categoryFilter}
            onSelectCategory={handleCategoryCardSelect}
          />
        )}
      </section>

      {/* 3. Recent Public Complaints */}
      <PublicComplaintsSection
        categoryFilter={categoryFilter}
        onCategoryFilterChange={setCategoryFilter}
        onTrackSelect={handleTrackSelect}
      />

      {/* 5. Track Your Complaint */}
      <PublicTrackingSection trackSelection={trackSelection} />

      {/* 6. How CivixFix Works */}
      <section className="dashboard-section">
        <div className="page-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="section-title-lg">How CivixFix Works</h2>
            <p className="page-subtitle">
              A transparent three-step civic complaint lifecycle.
            </p>
          </div>
        </div>

        <div className="steps-grid">
          <div className="card step-card">
            <div className="step-number">1</div>
            <h3>Submit a Complaint</h3>
            <p>
              Sign in as a citizen, describe the municipal issue, choose a
              category and location, and attach an optional photo.
            </p>
          </div>

          <div className="card step-card">
            <div className="step-number">2</div>
            <h3>Track Complaint Progress</h3>
            <p>
              Receive an instant tracking ID like <code>CFX-2026-0001</code> to
              monitor every update publicly or from your dashboard.
            </p>
          </div>

          <div className="card step-card">
            <div className="step-number">3</div>
            <h3>Get the Issue Resolved</h3>
            <p>
              Municipal teams inspect the site, update the status to In Progress
              or Resolved, and post official resolution remarks.
            </p>
          </div>
        </div>
      </section>

      {/* 7. Live System Health */}
      <section className="dashboard-section" style={{ marginBottom: 0 }}>
        <div className="card">
          <div className="card-header-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span className="category-icon-box">
                <ActivityIcon size={18} />
              </span>
              <div>
                <h2 className="section-title">Live System Health</h2>
                <p className="chart-subtitle">
                  Real-time backend API and MongoDB Atlas status
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={checkHealth}
              className="btn btn-secondary btn-sm"
              disabled={checkingHealth}
            >
              {checkingHealth ? (
                <>
                  <LoadingSpinner inline /> Checking...
                </>
              ) : (
                'Refresh'
              )}
            </button>
          </div>

          {healthError && <div className="alert alert-error">{healthError}</div>}

          {checkingHealth && !health ? (
            <LoadingSpinner label="Checking API and database connection..." />
          ) : (
            health && (
              <div className="health-grid">
                <div className="health-item">
                  <span className="health-label">API Status</span>
                  <span className="badge badge-resolved">{health.status}</span>
                </div>
                <div className="health-item">
                  <span className="health-label">Database Status</span>
                  <span
                    className={
                      health.database === 'connected'
                        ? 'badge badge-resolved'
                        : 'badge badge-pending'
                    }
                  >
                    {health.database}
                  </span>
                </div>
                <div className="health-item">
                  <span className="health-label">Service</span>
                  <strong>{health.service || 'CiviXFix API'}</strong>
                </div>
                <div className="health-item">
                  <span className="health-label">Last Checked</span>
                  <span>
                    {health.timestamp
                      ? new Date(health.timestamp).toLocaleString()
                      : 'Just now'}
                  </span>
                </div>
              </div>
            )
          )}
        </div>
      </section>
    </div>
  );
}
