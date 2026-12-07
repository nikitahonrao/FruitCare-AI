
import {
  Image,
  HeartPulse,
  Activity,
  AlertTriangle,
  TrendingUp,
  Leaf
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

import StatCard from "../components/StatCard";

const weeklyData = [
  { day: "Mon", predictions: 12 },
  { day: "Tue", predictions: 18 },
  { day: "Wed", predictions: 15 },
  { day: "Thu", predictions: 24 },
  { day: "Fri", predictions: 20 },
  { day: "Sat", predictions: 28 },
  { day: "Sun", predictions: 22 }
];

const diseaseData = [
  { name: "Healthy", value: 45 },
  { name: "Diseased", value: 35 },
  { name: "Other", value: 20 }
];

const COLORS = ["#279653", "#E69A42", "#9BB5A1"];

function Dashboard() {
  return (
    <div className="page-content">

      <section className="hero">
        <div>
          <p className="hero-tag">SMART FRUIT HEALTH MONITORING</p>
          <h2>Protect your fruits with AI.</h2>
          <p>
            Detect possible diseases in Fig and Dragon Fruit
            using intelligent image analysis.
          </p>
        </div>
        <Leaf size={85} className="hero-icon" />
      </section>

      <div className="section-heading">
        <div>
          <h2>Overview</h2>
          <p>Your fruit health monitoring summary</p>
        </div>
        <span className="demo-label">SAMPLE DASHBOARD DATA</span>
      </div>

      <section className="stats">

        <StatCard
          title="Total Predictions"
          value="--"
          description="No database connected yet"
          icon={Image}
        />

        <StatCard
          title="Healthy Results"
          value="--"
          description="Awaiting real predictions"
          icon={HeartPulse}
        />

        <StatCard
          title="Diseases Detected"
          value="--"
          description="Awaiting real predictions"
          icon={AlertTriangle}
        />

        <StatCard
          title="Model Status"
          value="Mock"
          description="Temporary API mode"
          icon={Activity}
        />

      </section>

      <section className="charts-grid">

        <div className="chart-card">
          <div className="chart-heading">
            <div>
              <h3>Weekly Analysis</h3>
              <p>Illustrative prediction activity</p>
            </div>
            <TrendingUp color="#279653" />
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={weeklyData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="predictions"
                fill="#279653"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-heading">
            <div>
              <h3>Health Distribution</h3>
              <p>Illustrative sample distribution</p>
            </div>
          </div>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={diseaseData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="48%"
                outerRadius={85}
                label
              >
                {diseaseData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>

          <div className="chart-legend">
            {diseaseData.map((item, index) => (
              <span key={item.name}>
                <i style={{ background: COLORS[index] }} />
                {item.name}
              </span>
            ))}
          </div>
        </div>

      </section>

      <section className="recent-card">
        <div className="chart-heading">
          <div>
            <h3>Recent Activity</h3>
            <p>Your latest fruit analysis records will appear here.</p>
          </div>
        </div>

        <div className="empty-state">
          <Image size={35} />
          <p>No prediction history available yet.</p>
          <span>Upload a fruit image to get started.</span>
        </div>
      </section>

    </div>
  );
}

export default Dashboard;
