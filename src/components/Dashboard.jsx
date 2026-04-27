import { useState, useEffect } from 'react';
import { ref, onValue, set } from 'firebase/database';
import { database, isConfigured } from '../firebase';
import StatusCard from './StatusCard';

/**
 * Returns the color class based on fill percentage.
 *   < 50  → green
 *   50–80 → yellow
 *   > 80  → red
 */
function getFillColor(level) {
  if (level > 80) return 'red';
  if (level >= 50) return 'yellow';
  return 'green';
}

/**
 * Returns a human-friendly label for the fill status.
 */
function getFillHint(level) {
  if (level > 80) return 'Almost full — needs emptying soon';
  if (level >= 50) return 'Moderately full';
  return 'Plenty of room';
}

/**
 * Formats an ISO timestamp or Firebase server value into a readable string.
 */
function formatTime(timestamp) {
  if (!timestamp) return '—';
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return String(timestamp);
  return date.toLocaleString();
}

/**
 * Dashboard — Main component that subscribes to bin_1 data
 * from Firebase Realtime Database and renders the monitoring UI.
 */
function Dashboard() {
  const [binData, setBinData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ── Subscribe to Firebase realtime updates ──
  useEffect(() => {
    // If Firebase isn't configured, show a helpful message
    if (!isConfigured || !database) {
      setError(
        'Firebase is not configured. Copy .env.example → .env and add your Firebase credentials, then restart the dev server.'
      );
      setLoading(false);
      return;
    }

    const binRef = ref(database, 'bin_1');

    const unsubscribe = onValue(
      binRef,
      (snapshot) => {
        const data = snapshot.val();
        setBinData(data);
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Firebase read error:', err);
        setError('Failed to connect to Firebase. Check your config.');
        setLoading(false);
      }
    );

    // Cleanup listener on unmount
    return () => unsubscribe();
  }, []);

  // ── Simulate data change (for testing without hardware) ──
  const simulateData = () => {
    if (!isConfigured || !database) {
      setError('Cannot simulate — Firebase is not configured.');
      return;
    }

    const randomFill = Math.floor(Math.random() * 101); // 0–100
    const randomLid = Math.random() > 0.5 ? 'open' : 'closed';

    const simulated = {
      fillLevel: randomFill,
      lidStatus: randomLid,
      lastUpdated: new Date().toISOString(),
      sensorStatus: {
        lidSensor: Math.random() > 0.1,
        fillSensor: Math.random() > 0.1,
        servo: Math.random() > 0.15,
      },
    };

    const binRef = ref(database, 'bin_1');
    set(binRef, simulated).catch((err) => {
      console.error('Simulate write error:', err);
      setError('Could not write simulated data.');
    });
  };

  // ── Loading state ──
  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner" />
        <p className="loading__text">Connecting to SmartBINN…</p>
      </div>
    );
  }

  // ── Error with no data ──
  if (error && !binData) {
    return (
      <div className="dashboard">
        <div className="error-banner">{error}</div>
      </div>
    );
  }

  // ── Derived values ──
  const fillLevel = binData?.fillLevel ?? 0;
  const lidStatus = binData?.lidStatus ?? 'unknown';
  const lastUpdated = binData?.lastUpdated;
  const sensors = binData?.sensorStatus ?? {};
  const fillColor = getFillColor(fillLevel);

  const sensorList = [
    { key: 'lidSensor', label: 'Lid Sensor', icon: '📡' },
    { key: 'fillSensor', label: 'Fill Sensor', icon: '📏' },
    { key: 'servo', label: 'Servo Motor', icon: '⚙️' },
  ];

  return (
    <div className="dashboard">
      {/* Error banner (non-blocking) */}
      {error && <div className="error-banner">{error}</div>}

      {/* ── Fill Level ── */}
      <StatusCard label="Fill Level">
        <div className={`fill-level fill--${fillColor}`}>
          <span className="fill-level__percentage">{fillLevel}%</span>
          <div className="fill-level__bar-wrapper">
            <div className="fill-level__bar-track">
              <div
                className="fill-level__bar-fill"
                style={{ width: `${Math.min(fillLevel, 100)}%` }}
              />
            </div>
            <span className="fill-level__hint">{getFillHint(fillLevel)}</span>
          </div>
        </div>
      </StatusCard>

      {/* ── Lid Status ── */}
      <StatusCard label="Lid Status">
        <div className="lid-status">
          <span className="lid-status__label" style={{ fontSize: '1.5rem' }}>
            {lidStatus === 'open' ? '🔓' : '🔒'}
          </span>
          <span
            className={`badge badge--${lidStatus === 'open' ? 'open' : 'closed'}`}
          >
            <span className="badge__dot" />
            {lidStatus.charAt(0).toUpperCase() + lidStatus.slice(1)}
          </span>
        </div>
      </StatusCard>

      {/* ── Sensor Status ── */}
      <StatusCard label="Sensor Health">
        <div className="sensor-grid">
          {sensorList.map(({ key, label, icon }) => {
            const isOk = sensors[key] === true;
            return (
              <div
                key={key}
                className={`sensor-item sensor-item--${isOk ? 'ok' : 'error'}`}
              >
                <span className="sensor-item__icon">{icon}</span>
                <span className="sensor-item__label">{label}</span>
                <span
                  className={`sensor-item__status sensor-item__status--${isOk ? 'ok' : 'error'}`}
                >
                  {isOk ? 'Online' : 'Offline'}
                </span>
              </div>
            );
          })}
        </div>
      </StatusCard>

      {/* ── Last Updated ── */}
      <div className="last-updated">
        Last updated:{' '}
        <span className="last-updated__time">{formatTime(lastUpdated)}</span>
      </div>

      {/* ── Simulate Button ── */}
      <div className="simulate-section">
        <button className="simulate-btn" onClick={simulateData} id="simulate-btn">
          🧪 Simulate Random Data (Testing)
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
