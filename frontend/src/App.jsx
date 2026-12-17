import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertCircle, CheckCircle2, Clock3, Cpu, HardDrive,
  RefreshCw, Server, Zap, Search, Filter, Settings as SettingsIcon,
  ShieldCheck, Bell, Gauge, Cloud, Save, TrendingUp
} from 'lucide-react';

import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip,
  XAxis, YAxis, BarChart, Bar, LineChart, Line
} from 'recharts';

import Sidebar from './components/Sidebar.jsx';
import Navbar from './components/Navbar.jsx';
import MetricCard from './components/MetricCard.jsx';
import IncidentTable from './components/IncidentTable.jsx';
import AlertPanel from './components/AlertPanel.jsx';
import {
  getDashboardData, updateIncident, acknowledgeAlert,
  saveWorkspaceSettings
} from './services/api.js';
import {
  loadThresholds, evaluateThresholdAlerts
} from './services/preferences.js';

export default function App() {
  const [active, setActive] = useState('Overview');
  const [data, setData] = useState({
    metrics: [], incidents: [], alerts: [], demo: true
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('All');
  const [thresholds, setThresholds] = useState(loadThresholds);
  const [saved, setSaved] = useState(false);
  const [acknowledgedThresholdAlerts, setAcknowledgedThresholdAlerts] = useState([]);

  const latest = data.metrics.at(-1) || {
    cpu: 0, memory: 0, latency: 0, errors: 0
  };

  const openCount = data.incidents.filter(
    x => x.status !== 'Resolved'
  ).length;

  const criticalCount = data.incidents.filter(
    x => x.severity === 'Critical' && x.status !== 'Resolved'
  ).length;

  const chartData = useMemo(() => data.metrics, [data.metrics]);

  const thresholdAlerts = useMemo(
    () => evaluateThresholdAlerts(
      data.metrics,
      thresholds,
      acknowledgedThresholdAlerts
    ),
    [data.metrics, thresholds, acknowledgedThresholdAlerts]
  );

  const allAlerts = useMemo(
    () => [...thresholdAlerts, ...data.alerts],
    [thresholdAlerts, data.alerts]
  );

  async function refresh() {
    setLoading(true);
    try {
      setData(await getDashboardData());
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function resolve(id) {
    try {
      await updateIncident(id, 'Resolved');
      setData(old => ({
        ...old,
        incidents: old.incidents.map(item =>
          item.id === id ? { ...item, status: 'Resolved' } : item
        )
      }));
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function ack(id) {
    try {
      if (id.startsWith('THR-')) {
        setAcknowledgedThresholdAlerts(old =>
          old.includes(id) ? old : [...old, id]
        );
      } else {
        await acknowledgeAlert(id);
      }

      setData(old => ({
        ...old,
        alerts: old.alerts.map(item =>
          item.id === id ? { ...item, acknowledged: true } : item
        )
      }));
    } catch (error) {
      setMessage(error.message);
    }
  }

  const filteredIncidents = data.incidents.filter(item => {
    const matchesSearch =
      `${item.id} ${item.title} ${item.service}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesSeverity =
      severityFilter === 'All' || item.severity === severityFilter;

    return matchesSearch && matchesSeverity;
  });

  const filteredAlerts = allAlerts.filter(item =>
    `${item.id} ${item.title} ${item.source}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  async function saveSettings() {
    try {
      const result = await saveWorkspaceSettings(thresholds);
      setThresholds(result.thresholds);
      setAcknowledgedThresholdAlerts([]);
      setMessage('');
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      setMessage(`Unable to save preferences: ${error.message}`);
    }
  }

  function PageHeading({ title, description, children }) {
    return (
      <div className="page-heading">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {children}
      </div>
    );
  }

  function ChartPanel({ title, description, children }) {
    return (
      <article className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
        <div className="chart">{children}</div>
      </article>
    );
  }

  function PerformanceChart() {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b8def" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#5b8def" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#263247" vertical={false} />
          <XAxis dataKey="time" stroke="#718096" tickLine={false} axisLine={false} />
          <YAxis stroke="#718096" tickLine={false} axisLine={false} domain={[0, 100]} />
          <Tooltip contentStyle={{
            background: '#111c2e',
            border: '1px solid #2a3850',
            borderRadius: 10
          }} />
          <Area type="monotone" dataKey="cpu" name="CPU" stroke="#6c9cff"
            fill="url(#cpuFill)" strokeWidth={2.5} />
          <Area type="monotone" dataKey="memory" name="Memory"
            stroke="#a78bfa" fill="transparent" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    );
  }

  function LatencyChart() {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid stroke="#263247" vertical={false} />
          <XAxis dataKey="time" stroke="#718096" tickLine={false} axisLine={false} />
          <YAxis stroke="#718096" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{
            background: '#111c2e',
            border: '1px solid #2a3850',
            borderRadius: 10
          }} />
          <Bar dataKey="latency" name="Latency" fill="#39b7a5"
            radius={[5, 5, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    );
  }

  function ErrorChart() {
    return (
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid stroke="#263247" vertical={false} />
          <XAxis dataKey="time" stroke="#718096" tickLine={false} axisLine={false} />
          <YAxis stroke="#718096" tickLine={false} axisLine={false} />
          <Tooltip contentStyle={{
            background: '#111c2e',
            border: '1px solid #2a3850',
            borderRadius: 10
          }} />
          <Line type="monotone" dataKey="errors" name="Errors"
            stroke="#f17878" strokeWidth={2.5} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  function OverviewPage() {
    return (
      <>
        <div className="welcome-row">
          <div>
            <h2>Good afternoon, Deepak <span>✦</span></h2>
            <p>Here's what's happening across your cloud environment.</p>
          </div>
          <button className="refresh-button" onClick={refresh}>
            <RefreshCw size={15} /> Refresh data
          </button>
        </div>

        <section className="metric-grid">
          <MetricCard label="CPU UTILIZATION" value={latest.cpu}
            unit="%" change="Current utilization" icon={Cpu} />
          <MetricCard label="MEMORY USAGE" value={latest.memory}
            unit="%" change="Across monitored services" icon={HardDrive} tone="purple" />
          <MetricCard label="API LATENCY" value={latest.latency}
            unit="ms" change="Average response time" icon={Activity} tone="orange" />
          <MetricCard label="OPEN INCIDENTS" value={openCount}
            unit="" change={`${criticalCount} critical incidents`}
            icon={AlertCircle} tone="red" />
        </section>

        <section className="charts-grid">
          <ChartPanel title="Performance overview"
            description="CPU and memory utilization over time">
            <PerformanceChart />
          </ChartPanel>
          <ChartPanel title="Request latency"
            description="Average API response time">
            <LatencyChart />
          </ChartPanel>
        </section>

        <section className="content-grid">
          <article className="panel">
            <div className="panel-heading">
              <div>
                <h3>Recent incidents</h3>
                <p>Review and manage active incidents</p>
              </div>
              <button className="text-button"
                onClick={() => setActive('Incidents')}>View all</button>
            </div>
            <IncidentTable incidents={data.incidents.slice(0, 3)}
              onResolve={resolve} />
          </article>

          <article className="panel">
            <div className="panel-heading">
              <div>
                <h3>Alert activity</h3>
                <p>Latest triggered alerts</p>
              </div>
              <span className="count-badge">
                {allAlerts.filter(x => !x.acknowledged).length} new
              </span>
            </div>
            <AlertPanel alerts={allAlerts} onAcknowledge={ack} />
          </article>
        </section>
      </>
    );
  }

  function MonitoringPage() {
    return (
      <>
        <PageHeading title="Infrastructure Monitoring"
          description="Monitor resource utilization and application performance." >
          <span className="live-label"><i /> DEMO METRICS</span>
        </PageHeading>

        <section className="metric-grid">
          <MetricCard label="CPU UTILIZATION" value={latest.cpu}
            unit="%" change={`Alert threshold: ${thresholds.cpu}%`} icon={Cpu} />
          <MetricCard label="MEMORY USAGE" value={latest.memory}
            unit="%" change={`Alert threshold: ${thresholds.memory}%`}
            icon={HardDrive} tone="purple" />
          <MetricCard label="API LATENCY" value={latest.latency}
            unit="ms" change={`Alert threshold: ${thresholds.latency} ms`}
            icon={Gauge} tone="orange" />
          <MetricCard label="ERROR COUNT" value={latest.errors}
            unit="" change={`Threshold: ${thresholds.errors}`}
            icon={AlertCircle} tone="red" />
        </section>

        <section className="charts-grid">
          <ChartPanel title="CPU and memory utilization"
            description="Resource utilization trend">
            <PerformanceChart />
          </ChartPanel>
          <ChartPanel title="API latency"
            description="Response time in milliseconds">
            <LatencyChart />
          </ChartPanel>
          <ChartPanel title="Application errors"
            description="Error count over the selected period">
            <ErrorChart />
          </ChartPanel>
          <article className="panel">
            <div className="panel-heading">
              <div>
                <h3>Monitoring status</h3>
                <p>Current environment overview</p>
              </div>
              <span className="pill resolved">Active</span>
            </div>
            <div className="status-list">
              <div><span>Cloud region</span><b>us-central1</b></div>
              <div><span>Monitoring source</span><b>Demo dataset</b></div>
              <div><span>Metric samples</span><b>{chartData.length}</b></div>
              <div><span>Open incidents</span><b>{openCount}</b></div>
              <div><span>Unacknowledged alerts</span>
                <b>{allAlerts.filter(x => !x.acknowledged).length}</b></div>
            </div>
          </article>
        </section>
      </>
    );
  }

  function IncidentsPage() {
    return (
      <>
        <PageHeading title="Incident Management"
          description="Search, investigate and resolve operational incidents." >
          <span className="count-badge">{openCount} open incidents</span>
        </PageHeading>

        <section className="metric-grid">
          <MetricCard label="TOTAL INCIDENTS" value={data.incidents.length}
            unit="" change="Recorded incidents" icon={AlertCircle} />
          <MetricCard label="CRITICAL" value={criticalCount}
            unit="" change="Requires priority attention" icon={Zap} tone="red" />
          <MetricCard label="INVESTIGATING"
            value={data.incidents.filter(x => x.status === 'Investigating').length}
            unit="" change="Under investigation" icon={Activity} tone="orange" />
          <MetricCard label="RESOLVED"
            value={data.incidents.filter(x => x.status === 'Resolved').length}
            unit="" change="Successfully resolved" icon={CheckCircle2} tone="purple" />
        </section>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <h3>Incident register</h3>
              <p>All incidents in the current dataset</p>
            </div>
          </div>
          <div className="filter-toolbar">
            <div className="search-field">
              <Search size={16} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search incidents or services..." />
            </div>
            <div className="filter-field">
              <Filter size={15} />
              <select value={severityFilter}
                onChange={e => setSeverityFilter(e.target.value)}>
                <option value="All">All severities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
              </select>
            </div>
          </div>
          <IncidentTable incidents={filteredIncidents} onResolve={resolve} />
        </article>
      </>
    );
  }

  function AlertsPage() {
    return (
      <>
        <PageHeading title="Alert Center"
          description="Review triggered alerts and acknowledgement status." >
          <span className="count-badge">
            {allAlerts.filter(x => !x.acknowledged).length} unacknowledged
          </span>
        </PageHeading>

        <section className="metric-grid">
          <MetricCard label="TOTAL ALERTS" value={allAlerts.length}
            unit="" change="Recorded alerts" icon={Bell} />
          <MetricCard label="UNACKNOWLEDGED"
            value={allAlerts.filter(x => !x.acknowledged).length}
            unit="" change="Awaiting review" icon={AlertCircle} tone="red" />
          <MetricCard label="ACKNOWLEDGED"
            value={allAlerts.filter(x => x.acknowledged).length}
            unit="" change="Reviewed alerts" icon={CheckCircle2} tone="purple" />
          <MetricCard label="CRITICAL ALERTS"
            value={allAlerts.filter(x => x.severity === 'Critical').length}
            unit="" change="High-priority notifications" icon={Zap} tone="orange" />
        </section>

        <article className="panel">
          <div className="panel-heading">
            <div>
              <h3>Alert history</h3>
              <p>Review and acknowledge alerts</p>
            </div>
          </div>
          <div className="filter-toolbar">
            <div className="search-field">
              <Search size={16} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search alerts..." />
            </div>
          </div>
          <AlertPanel alerts={filteredAlerts} onAcknowledge={ack} />
        </article>
      </>
    );
  }

  function SettingsPage() {
    const fields = [
      ['cpu', 'CPU utilization', '%', 100],
      ['memory', 'Memory utilization', '%', 100],
      ['latency', 'API latency', 'ms', 2000],
      ['errors', 'Application errors', '', 100]
    ];

    return (
      <>
        <PageHeading title="Workspace Settings"
          description="Configure monitoring preferences and operational thresholds." />

        <div className="settings-grid">
          <article className="panel settings-panel">
            <div className="settings-title">
              <Gauge size={20} />
              <div>
                <h3>Monitoring thresholds</h3>
                <p>Set the values at which alerts should be raised.</p>
              </div>
            </div>

            {fields.map(([key, label, unit, max]) => (
              <div className="setting-row" key={key}>
                <label htmlFor={`threshold-${key}`}>{label}</label>
                <div className="threshold-control">
                  <input id={`threshold-${key}`} type="number" min="1"
                    max={max} value={thresholds[key]}
                    onChange={e => setThresholds(old => ({
                      ...old,
                      [key]: Math.min(max, Math.max(1, Number(e.target.value)))
                    }))} />
                  <span>{unit || 'count'}</span>
                </div>
              </div>
            ))}

            <button className="refresh-button save-button" onClick={saveSettings}>
              <Save size={15} /> Save preferences
            </button>
            {saved && <p className="success-message">
              <CheckCircle2 size={15} /> Preferences saved in this browser.
            </p>}
          </article>

          <div className="settings-side">
            <article className="panel settings-panel">
              <div className="settings-title">
                <Cloud size={20} />
                <div>
                  <h3>Environment</h3>
                  <p>CloudPulse workspace information</p>
                </div>
              </div>
              <div className="status-list">
                <div><span>Platform</span><b>Google Cloud</b></div>
                <div><span>Region</span><b>us-central1</b></div>
                <div><span>Frontend</span><b>React + Vite</b></div>
                <div><span>Backend</span><b>Cloud Functions Gen 2</b></div>
                <div><span>Current mode</span><b>Demo</b></div>
              </div>
            </article>

            <article className="panel settings-panel">
              <div className="settings-title">
                <ShieldCheck size={20} />
                <div>
                  <h3>Security overview</h3>
                  <p>Current implementation status</p>
                </div>
              </div>
              <div className="status-list">
                <div><span>Authentication</span><b>Not configured</b></div>
                <div><span>Role-based access</span><b>Planned</b></div>
                <div><span>API integration</span><b>Pending</b></div>
                <div><span>Secret management</span><b>Planned</b></div>
              </div>
              <p className="settings-note">
                Security features will be enabled as the GCP integration is implemented.
              </p>
            </article>
          </div>
        </div>
      </>
    );
  }

  const pages = {
    Overview: OverviewPage,
    Monitoring: MonitoringPage,
    Incidents: IncidentsPage,
    Alerts: AlertsPage,
    Settings: SettingsPage
  };

  const CurrentPage = pages[active] || OverviewPage;

  return (
    <div className="app-shell">
      <Sidebar active={active} onChange={page => {
        setActive(page);
        setSearch('');
        setSeverityFilter('All');
      }} />

      <main className="main-area">
        <Navbar title={active} demo={data.demo} />

        <div className="page-content">
          {message && <div className="error-banner">{message}</div>}
          {loading && <div className="loading">Loading CloudPulse data…</div>}
          <CurrentPage />
          <footer className="footer">
            <span><CheckCircle2 size={14} /> CloudPulse demo services available</span>
            <span><Clock3 size={14} /> Updated {new Date().toLocaleTimeString()}</span>
            <span><Server size={14} /> Region: us-central1</span>
            <span><TrendingUp size={14} /> Monitoring dashboard</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
