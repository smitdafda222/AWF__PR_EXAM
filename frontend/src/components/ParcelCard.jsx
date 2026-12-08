const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#64748b',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLOR_MAP[status] || '#64748b';

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-row">
          {serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-meta">
        <div>
          <span className="label">Destination</span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span className="label">Weight</span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span className="label">Service Type</span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div>
          <span className="label">Charge</span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
