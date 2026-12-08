const statusColors = {
  booked: "#2563eb",
  "in-transit": "#f59e0b",
  "out-for-delivery": "#9333ea",
  delivered: "#16a34a",
  cancelled: "#6b7280"
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) => (
  <article className="parcel-card">
    <h2>{trackingId}</h2>
    <p>Destination: {destinationCity}</p>
    <p>Weight: {weightKg} kg</p>
    <p>Service: {serviceType}</p>
    <p>Charge: ₹{charge}</p>
    <span className="status-badge" style={{ backgroundColor: statusColors[status] || "#6b7280" }}>
      {status}
    </span>
    {serviceType === "express" && <span className="express-tag">EXPRESS</span>}
    {status === "booked" && (
      <button className="button cancel-button" onClick={() => onCancel(trackingId)}>
        Cancel
      </button>
    )}
  </article>
);

export default ParcelCard;
