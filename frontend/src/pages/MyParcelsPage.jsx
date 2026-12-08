import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

const MyParcelsPage = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let active = true;

    const fetchParcels = async () => {
      try {
        const data = await apiFetch("/parcels/my", { token });
        if (active) setParcels(data.parcels);
      } catch (requestError) {
        if (requestError.status === 401) {
          logout();
          navigate("/");
        }
        if (active) {
          setError("Unable to load your parcels. Please try again.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;

    try {
      const data = await apiFetch(`/parcels/${parcel._id}/cancel`, {
        method: "PATCH",
        token
      });
      setParcels((current) => current.map((item) => (
        item._id === parcel._id
          ? { ...data.parcel, originHubId: item.originHubId }
          : item
      )));
    } catch (requestError) {
      setError(requestError.message || "Unable to cancel this parcel.");
    }
  };

  const filteredParcels = filter === "All"
    ? parcels
    : parcels.filter((parcel) => parcel.status === filter);

  if (loading) return <p className="page-container">Loading parcels...</p>;
  if (error && parcels.length === 0) return <p className="page-container error">{error}</p>;

  return (
    <main className="page-container">
      <h1>My Parcels</h1>
      <label className="filter-control">
        Filter status
        <select value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option>All</option>
          <option value="booked">booked</option>
          <option value="in-transit">in-transit</option>
          <option value="out-for-delivery">out-for-delivery</option>
          <option value="delivered">delivered</option>
          <option value="cancelled">cancelled</option>
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      {filteredParcels.length === 0 ? (
        <p>No parcels found.</p>
      ) : (
        <section className="parcel-list">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  );
};

export default MyParcelsPage;
