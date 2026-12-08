import { useEffect, useState } from "react";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";

const BookParcelPage = () => {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");
  const [trackingId, setTrackingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/hubs")
      .then((data) => {
        if (active) setHubs(data.hubs.filter((hub) => hub.isOperational));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => {
      active = false;
    };
  }, []);

  const estimate = weightKg
    ? Math.round((50 + 20 * Number(weightKg)) * (serviceType === "express" ? 1.5 : 1))
    : 0;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTrackingId("");
    setError("");

    try {
      const data = await apiFetch("/parcels", {
        method: "POST",
        token,
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType
        })
      });
      setTrackingId(data.parcel.trackingId);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="page-container">
      <h1>Book a Parcel</h1>
      <form className="form-container" onSubmit={handleSubmit}>
        <label>
          Origin hub
          <select value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} required>
            <option value="">Select an operational hub</option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>{hub.name} - {hub.city}</option>
            ))}
          </select>
        </label>
        <label>
          Destination city
          <input
            value={destinationCity}
            onChange={(event) => setDestinationCity(event.target.value)}
            required
          />
        </label>
        <label>
          Weight in kg
          <input
            type="number"
            min="0.1"
            max="30"
            step="0.1"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
            required
          />
        </label>
        <label>
          Service type
          <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
            <option value="standard">Standard</option>
            <option value="express">Express</option>
          </select>
        </label>
        <p>Estimated charge: ₹{estimate}</p>
        <button className="button" type="submit">Book parcel</button>
        {trackingId && <p className="success">Parcel booked. Tracking ID: {trackingId}</p>}
        {error && <p className="error">{error}</p>}
      </form>
    </main>
  );
};

export default BookParcelPage;
