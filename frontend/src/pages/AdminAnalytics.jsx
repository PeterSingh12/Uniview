import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from 'recharts';
import './Admin.css';

const GREEN_PALETTE = [
  '#166534',
  '#15803d',
  '#16a34a',
  '#22c55e',
  '#4ade80',
  '#86efac'
];

const AdminAnalytics = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    const res = await api.get('/Reviews/analytics');
    setData(res.data);
  };

  if (!data) return <div className="container">Loading Analytics...</div>;

  const pending =
    data.statusStats.find(s => s._id === 'Pending')?.count || 0;
  const inProgress =
    data.statusStats.find(s => s._id === 'In Progress')?.count || 0;
  const resolved =
    data.statusStats.find(s => s._id === 'Resolved')?.count || 0;

  const monthlyFormatted = data.monthlyTrend.map(item => ({
    month: `${item._id.month}/${item._id.year}`,
    count: item.count
  }));

  return (
    <div className="container admin-container">
      <h1 className="dashboard-title">Analytics Dashboard</h1>

      {/* KPI CARDS */}
      <div className="admin-stats">
        {[
          ['Total Reviews', data.totalReviews],
          ['Pending', pending],
          ['In Progress', inProgress],
          ['Resolved', resolved]
        ].map(([label, value], i) => (
          <div className="admin-stat-card premium-card" key={i}>
            <h3>{value}</h3>
            <p>{label}</p>
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="charts-grid">

        <div className="card chart-card premium-card">
          <h3>Reviews by Category</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={data.categoryStats}>
              <CartesianGrid strokeDasharray="4 4" stroke="#d1fae5" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Bar
                dataKey="count"
                radius={[12, 12, 0, 0]}
                animationDuration={1200}
              >
                {data.categoryStats.map((_, index) => (
                  <Cell
                    key={index}
                    fill={GREEN_PALETTE[index % GREEN_PALETTE.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card premium-card">
          <h3>Status Distribution</h3>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={data.statusStats}
                dataKey="count"
                nameKey="_id"
                outerRadius={105}
                innerRadius={55}
                paddingAngle={5}
                label
                animationDuration={1400}
              >
                {data.statusStats.map((_, index) => (
                  <Cell
                    key={index}
                    fill={GREEN_PALETTE[index % GREEN_PALETTE.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card chart-card full-width premium-card">
          <h3>Monthly Review Trend</h3>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={monthlyFormatted}>
              <defs>
                <linearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="4 4" stroke="#d1fae5" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="count"
                stroke="#16a34a"
                strokeWidth={4}
                fillOpacity={1}
                fill="url(#greenGradient)"
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

      </div>

      {/* TABLE */}
      <div className="card mt-3 premium-card">
        <h3>Top Agreed Reviews</h3>
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Agrees</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.topAgreed.map(review => (
              <tr key={review._id}>
                <td>{review.title}</td>
                <td>{review.category}</td>
                <td>{review.agrees.length}</td>
                <td>{review.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAnalytics;