import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import '../styles/dashboard-main.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import ExportButtons from '../components/ExportButtons';

// TypeScript interfaces for dashboard data
interface Patient {
  name: string;
  age: number;
  impairment_level: string;
  serial_number: string;
  device_active: boolean;
}
interface Caregiver {
  name: string;
  phone_number: string;
}
interface DashboardData {
  user: Patient;
  caregiver: Caregiver;
  lastSync: string;
  currentLocation: string;
  locationUpdate: string;
  batteryLevel: string;
  batteryTime: string;
  activityText: string;
  stepCount: string;
  activityLog: Array<{ title: string; details: string; time: string; icon: string; color: string }>;
}


const fetchDashboardData = async (): Promise<any> => {
  // Helper to send error logs to backend
  const sendLogToBackend = async (msg: string) => {
    try {
      await fetch('http://localhost:5000/api/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      });
    } catch (err) {
      // Ignore backend log errors
    }
  };
  const token = localStorage.getItem('token');
  console.log('[DASHBOARD] Token in localStorage:', token);
  const res = await fetch('http://localhost:5000/api/dashboard', {
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  });
  // Log custom error/info headers from backend to browser console
  const loginError = res.headers.get('X-Login-Error');
  const loginInfo = res.headers.get('X-Login-Info');
  if (loginError) {
    console.error('[DASHBOARD] Backend error:', loginError);
    sendLogToBackend('[DASHBOARD] Backend error: ' + loginError);
  }
  if (loginInfo) {
    console.log('[DASHBOARD] Backend info:', loginInfo);
    sendLogToBackend('[DASHBOARD] Backend info: ' + loginInfo);
  }
  const data = await res.json();
  console.log('[DASHBOARD] API response:', data);
  sendLogToBackend('[DASHBOARD] API response: ' + JSON.stringify(data));
  return data;
};


const DashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);


  useEffect(() => {
    fetchDashboardData()
      .then(setData)
      .catch((err) => {
        setData({ error: 'Unable to load dashboard. Please try again.' });
      });
  }, []);


  // Handler for sidebar hover/touch
  const handleSidebarExpand = (expanded: boolean) => setSidebarExpanded(expanded);


  if (!data) {
    return <div>Loading dashboard...</div>;
  }
  // Redirect to login if backend returns Unauthorized
  if (data.message === 'Unauthorized') {
    window.location.href = '/login';
    return null;
  }
  // Show backend error message if present
  if (data.message && !data.user) {
    return <div style={{color: 'red', fontWeight: 'bold', padding: '2rem'}}>Error: {data.message}</div>;
  }
  if (data.error) {
    return <div style={{color: 'red', fontWeight: 'bold', padding: '2rem'}}>Error: {data.error}</div>;
  }

  // Use only actual data fields from backend
  const { user, recent } = data;

  return (
    <div className="dashboard-container">
      <Sidebar expanded={sidebarExpanded} setExpanded={handleSidebarExpand} />
      <main className={sidebarExpanded ? "main-content-expanded" : "main-content-collapsed"}>
        <div className="dashboard-header">
          <h1>Monitoring Dashboard</h1>
        </div>
        <div className="patient-info-section">
          <div className="dashboard-info-avatar patient-avatar">{user?.name?.split(' ').map((n: string) => n[0]).join('').slice(0,2).toUpperCase()}</div>
          <div className="dashboard-info-details patient-details">
            <h3>{user?.name}</h3>
            <p>Email: {user?.email}</p>
            <p>Phone: {user?.phone}</p>
          </div>
        </div>
        <hr className="section-divider" />
        {/* Status Cards - Grid Layout */}
        <div className="dashboard-cards-grid">
          {/* Device Status Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Device Status</div>
                <div className="dashboard-card-value">
                  <span className="status-indicator online">
                    <i className="fas fa-circle"></i> ONLINE
                  </span>
                </div>
                <div className="card-trend">
                  <i className="fas fa-wifi"></i> Last sync: <span>{data.lastSync || 'N/A'}</span>
                </div>
              </div>
              <div className="dashboard-card-icon green">
                <i className="fas fa-walking"></i>
              </div>
            </div>
          </div>

          {/* Location Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Current Location</div>
                <div className="dashboard-card-value" style={{fontSize: '1.4rem'}}>{data.currentLocation || 'N/A'}</div>
                <div className="card-trend">
                  <i className="fas fa-clock"></i> Updated <span>{data.locationUpdate || 'N/A'}</span>
                </div>
              </div>
              <div className="dashboard-card-icon blue">
                <i className="fas fa-map-marker-alt"></i>
              </div>
            </div>
          </div>

          {/* Battery Level Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Battery Level</div>
                <div className="dashboard-card-value" style={{color: '#e67e22'}}>{data.batteryLevel || 'N/A'}</div>
                <div className="card-trend warning">
                  <i className="fas fa-battery-three-quarters"></i> <span>{data.batteryTime || 'N/A'}</span>
                </div>
              </div>
              <div className="dashboard-card-icon orange">
                <i className="fas fa-battery-three-quarters"></i>
              </div>
            </div>
          </div>

          {/* Activity Status Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Activity Status</div>
                <div className="dashboard-card-value" style={{color: '#9b59b6'}}>
                  <span className="status-indicator walking">
                    <i className="fas fa-walking"></i> {data.activityText || 'N/A'}
                  </span>
                </div>
                <div className="card-trend info">
                  <i className="fas fa-shoe-prints"></i> <span>{data.stepCount || 'N/A'}</span> steps today
                </div>
              </div>
              <div className="dashboard-card-icon purple">
                <i className="fas fa-shoe-prints"></i>
              </div>
            </div>
          </div>

          {/* Emergency System Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Emergency System</div>
                <div className="dashboard-card-value">
                  <span className="status-indicator online">
                    <i className="fas fa-check"></i> READY
                  </span>
                </div>
                <div className="card-trend">
                  <i className="fas fa-mobile-alt"></i> SMS alerts via GSM network
                </div>
              </div>
              <div className="dashboard-card-icon red">
                <i className="fas fa-exclamation-triangle"></i>
              </div>
            </div>
          </div>

          {/* Night Reflector Card */}
          <div className="dashboard-card">
            <div className="card-header">
              <div>
                <div className="dashboard-card-title">Night Reflector</div>
                <div className="dashboard-card-value">
                  <span className="status-indicator online" style={{color: '#f1c40f', fontWeight: 'bold'}}>
                    <i className="fas fa-sun" style={{color: '#f1c40f', marginRight: '8px'}}></i> ACTIVE
                  </span>
                </div>
                <div className="card-trend warning">
                  <i className="fas fa-lightbulb"></i> Auto-activates in low light
                </div>
              </div>
              <div className="dashboard-card-icon orange">
                <i className="fas fa-sun"></i>
              </div>
            </div>
          </div>
        </div>
        {/* Activity Log */}
        <div className="activity-log-section">
          <h3>Recent Activity</h3>
          <div className="activity-log">
            {recent && recent.length > 0 ? (
              recent.map((item: any, idx: number) => (
                <div key={idx} className="activity-item-card">
                  <div className="activity-details">
                    <strong>{item.action}</strong>
                    <span className="activity-time">{item.date}</span>
                  </div>
                </div>
              ))
            ) : (
              <div>No recent activity found.</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;