import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role !== 'agent') return;

    const loadAgentData = async () => {
      setLoading(true);
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();
        setParcels(parcelsData.parcels || []);
        setHubs(hubsData.hubs || []);
      } catch {
        setMessage('Failed to load agent operations data.');
      } finally {
        setLoading(false);
      }
    };

    loadAgentData();
  }, [role, token, logout]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleAdvanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        setMessage(data.message || 'Status update failed.');
        return;
      }

      setParcels((prev) =>
        prev.map((item) => (item._id === parcel._id ? data.parcel : item))
      );
      setMessage(`Updated ${parcel.trackingId} to "${nextStatus}".`);
    } catch {
      setMessage('Error updating parcel status.');
    }
  };

  const handleToggleHub = async (hubId) => {
    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setHubs((prev) =>
          prev.map((h) => (h._id === hubId ? data.hub : h))
        );
        setMessage(`Toggled operational status for ${data.hub.name}.`);
      }
    } catch {
      setMessage('Error toggling hub status.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="card">
        <h2>Agent Panel — Parcel Status Updates</h2>
        <p className="subtitle">
          Advance parcel shipments sequentially through booked → in-transit → out-for-delivery → delivered.
        </p>

        {message && <div className="alert alert-success">{message}</div>}

        {loading ? (
          <div className="loading-box">Loading parcels for agent review...</div>
        ) : parcels.length === 0 ? (
          <div className="loading-box">
            No parcels queued yet. Status update controls will appear here once customers book parcels.
          </div>
        ) : (
          <table className="agent-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Charge</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((parcel) => {
                const idx = FLOW.indexOf(parcel.status);
                const nextStatus =
                  idx !== -1 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                return (
                  <tr key={parcel._id}>
                    <td className="tracking-id">{parcel.trackingId}</td>
                    <td>{parcel.destinationCity}</td>
                    <td>{parcel.status}</td>
                    <td>₹{parcel.charge}</td>
                    <td>
                      {nextStatus ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => handleAdvanceStatus(parcel)}
                        >
                          Move to {nextStatus}
                        </button>
                      ) : (
                        <span style={{ color: '#64748b' }}>Finalized</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <h3>Hub Operational Controls</h3>
        <table className="agent-table">
          <thead>
            <tr>
              <th>Hub Name</th>
              <th>City</th>
              <th>Pincode</th>
              <th>Operational</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {hubs.map((hub) => (
              <tr key={hub._id}>
                <td>{hub.name}</td>
                <td>{hub.city}</td>
                <td>{hub.pincode}</td>
                <td>{hub.isOperational ? 'Yes' : 'No'}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    Toggle Status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
