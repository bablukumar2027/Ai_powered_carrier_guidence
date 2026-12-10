// src/components/Dashboard.js

import React, { useEffect, useState } from "react";
import RecentUpdatesSideSection from "../components/RecentUpdatesSideSection";
import useTrackTime from "../components/useTrackTime";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import "./Dashboard.css";

// Utility function for last 7 days
function getLastNDates(n = 7) {
  const dates = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    dates.push({
      iso: `${yyyy}-${mm}-${dd}`,
      label: d.toLocaleDateString(undefined, {
        weekday: "short",
        day: "numeric",
      }),
    });
  }
  return dates;
}

const Dashboard = () => {
  useTrackTime();

  const [chartData, setChartData] = useState([]);
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  // Fetch 7-day analytics
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const refreshChart = () => {
      fetch("https://carrier-1-9qft.onrender.com/api/analytics/user-week", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((res) => res.json())
        .then((records) => {
          const last7 = getLastNDates(7);
          const map = {};

          if (Array.isArray(records)) {
            records.forEach((r) => {
              map[r.date] = Math.round((r.timeSpent || 0) / 60);
            });
          }

          setChartData(
            last7.map((d) => ({
              date: d.iso,
              day: d.label,
              minutes: map[d.iso] || 0,
            }))
          );
        });
    };

    refreshChart();
    window.addEventListener("timeUpdated", refreshChart);

    return () => window.removeEventListener("timeUpdated", refreshChart);
  }, []);

  return (
    <>
      <div className="dashboard-container">

        <h1 className="welcome-title">
          Welcome, <span className="highlight">{user.name || "Student"}</span> 👋
        </h1>

        <div className="chart-card">
          <div className="chart-card-header">
            <h3 className="chart-title">Weekly Time Spent</h3>
            <p className="chart-sub">Minutes spent on site each day</p>
          </div>

          <div className="chart-area">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8eefc" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="minutes"
                  stroke="#6366f1"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-footer">
            <small>Last updated: {new Date().toLocaleString()}</small>
          </div>
        </div>

        <RecentUpdatesSideSection limit={5} />
      </div>
    </>
  );
};

export default Dashboard;
