import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';

const STATUS_COLORS = {
  Pending: '#d97706',
  'In Progress': '#0284c7',
  Resolved: '#16a34a',
  Rejected: '#dc2626',
};

const DONUT_COLORS = {
  Resolved: '#16a34a',
  Unresolved: '#2563eb',
};

function useCompactCharts() {
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 560 : false
  );

  useEffect(() => {
    const media = window.matchMedia('(max-width: 560px)');
    const update = () => setIsCompact(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isCompact;
}

export default function PublicAnalyticsCharts({
  overview,
  loading,
  granularity,
  onGranularityChange,
}) {
  const isCompact = useCompactCharts();

  if (loading && !overview) {
    return <LoadingSpinner label="Loading complaint analytics and charts..." />;
  }

  if (!overview) {
    return null;
  }

  const totalComplaints = overview.stats?.totalComplaints || 0;
  const resolutionRate = overview.stats?.resolutionRate || 0;

  const statusData = (overview.byStatus || []).filter((item) => item.value > 0);
  const categoryData = overview.byCategory || [];
  const trendsData = overview.trends || [];
  const donutData = (overview.resolvedVsUnresolved || []).filter(
    (item) => item.value > 0
  );

  const pieHeight = isCompact ? 245 : 275;
  const pieOuterRadius = isCompact ? 68 : 88;
  const donutInnerRadius = isCompact ? 45 : 58;
  const barHeight = isCompact ? 275 : 290;

  return (
    <div className="analytics-grid">
      {/* 1. Pie Chart: Complaints by Status */}
      <section className="card chart-card">
        <div className="card-header-row chart-header-wrap">
          <div>
            <h3 className="section-title">Complaints by Status</h3>
            <p className="chart-subtitle">Live distribution across workflow stages</p>
          </div>
          <span className="badge badge-blue">{totalComplaints} Total</span>
        </div>

        {statusData.length === 0 ? (
          <EmptyState
            icon="🥧"
            title="No status data yet"
            message="Charts will populate automatically once complaints are submitted."
          />
        ) : (
          <div className="chart-container" style={{ minHeight: pieHeight }}>
            <ResponsiveContainer width="100%" height={pieHeight} minWidth={0}>
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  outerRadius={pieOuterRadius}
                  paddingAngle={2}
                >
                  {statusData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={STATUS_COLORS[entry.name] || '#2563eb'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  wrapperStyle={{ fontSize: isCompact ? '11px' : '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 2. Donut Chart: Resolved vs Unresolved Complaints */}
      <section className="card chart-card">
        <div className="card-header-row chart-header-wrap">
          <div>
            <h3 className="section-title">Resolved vs Unresolved</h3>
            <p className="chart-subtitle">Overall municipal resolution progress</p>
          </div>
          <span className="badge badge-resolved">{resolutionRate}% Resolved</span>
        </div>

        {donutData.length === 0 ? (
          <EmptyState
            icon="🍩"
            title="No resolution data yet"
            message="Resolution ratio will appear here as complaints are filed."
          />
        ) : (
          <div
            className="chart-container chart-donut-wrap"
            style={{ minHeight: pieHeight }}
          >
            <ResponsiveContainer width="100%" height={pieHeight} minWidth={0}>
              <PieChart>
                <Pie
                  data={donutData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="46%"
                  innerRadius={donutInnerRadius}
                  outerRadius={pieOuterRadius}
                  paddingAngle={3}
                >
                  {donutData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={DONUT_COLORS[entry.name] || '#2563eb'}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend
                  verticalAlign="bottom"
                  wrapperStyle={{ fontSize: isCompact ? '11px' : '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center-label" aria-hidden="true">
              <div className="donut-center-value">{resolutionRate}%</div>
              <div className="donut-center-caption">Resolved</div>
            </div>
          </div>
        )}
      </section>

      {/* 3. Bar Chart: Complaints by Category */}
      <section className="card chart-card">
        <div className="card-header-row chart-header-wrap">
          <div>
            <h3 className="section-title">Complaints by Category</h3>
            <p className="chart-subtitle">Volume breakdown by civic issue type</p>
          </div>
        </div>

        {totalComplaints === 0 ? (
          <EmptyState
            icon="📊"
            title="No category metrics yet"
            message="Category totals will display once public complaints exist."
          />
        ) : (
          <div className="chart-container" style={{ minHeight: barHeight }}>
            <ResponsiveContainer width="100%" height={barHeight} minWidth={0}>
              <BarChart
                data={categoryData}
                margin={{
                  top: 10,
                  right: isCompact ? 6 : 12,
                  left: isCompact ? -22 : -12,
                  bottom: isCompact ? 28 : 20,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: isCompact ? 10 : 11, fill: '#475569' }}
                  interval={0}
                  angle={isCompact ? -32 : -16}
                  textAnchor="end"
                  height={isCompact ? 64 : 52}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: isCompact ? 10 : 12, fill: '#475569' }}
                />
                <Tooltip />
                <Legend
                  verticalAlign="top"
                  height={28}
                  wrapperStyle={{ fontSize: isCompact ? '11px' : '12px' }}
                />
                <Bar
                  dataKey="count"
                  name="Complaints"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* 4. Line Chart: Complaint Submission Trends */}
      <section className="card chart-card">
        <div className="card-header-row chart-header-wrap">
          <div>
            <h3 className="section-title">Complaint Submission Trends</h3>
            <p className="chart-subtitle">
              {granularity === 'monthly' ? 'Monthly' : 'Daily'} submission volume
            </p>
          </div>

          <div
            className="segmented-control"
            role="group"
            aria-label="Trend granularity"
          >
            <button
              type="button"
              className={`segmented-btn ${granularity === 'daily' ? 'active' : ''}`}
              onClick={() => onGranularityChange('daily')}
            >
              Daily
            </button>
            <button
              type="button"
              className={`segmented-btn ${granularity === 'monthly' ? 'active' : ''}`}
              onClick={() => onGranularityChange('monthly')}
            >
              Monthly
            </button>
          </div>
        </div>

        {trendsData.length === 0 ? (
          <EmptyState
            icon="📈"
            title="No submission trend data yet"
            message="Time-series trends will appear once complaints are submitted."
          />
        ) : (
          <div className="chart-container" style={{ minHeight: barHeight }}>
            <ResponsiveContainer width="100%" height={barHeight} minWidth={0}>
              <LineChart
                data={trendsData}
                margin={{
                  top: 10,
                  right: isCompact ? 8 : 16,
                  left: isCompact ? -22 : -12,
                  bottom: 12,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: isCompact ? 10 : 11, fill: '#475569' }}
                  minTickGap={isCompact ? 20 : 10}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: isCompact ? 10 : 12, fill: '#475569' }}
                />
                <Tooltip />
                <Legend
                  verticalAlign="top"
                  height={28}
                  wrapperStyle={{ fontSize: isCompact ? '11px' : '12px' }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Submitted"
                  stroke="#1d4ed8"
                  strokeWidth={2.5}
                  dot={{ r: isCompact ? 3 : 4, fill: '#2563eb' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
