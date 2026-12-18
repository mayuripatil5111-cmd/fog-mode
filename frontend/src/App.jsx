
import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [delay, setDelay] = useState(20);
  const [risk, setRisk] = useState(null);
  const [riskLoading, setRiskLoading] = useState(false);
  const [riskError, setRiskError] = useState("");
  const [completeResult, setCompleteResult] = useState(null);
const [completeLoading, setCompleteLoading] = useState(false);
  const [incomingArrival, setIncomingArrival] = useState("2026-12-20T09:30");
const [scheduledDeparture, setScheduledDeparture] = useState("2026-12-20T10:00");
const [turnaround, setTurnaround] = useState(45);

const [rakeResult, setRakeResult] = useState(null);
const [rakeLoading, setRakeLoading] = useState(false);
const [rakeError, setRakeError] = useState("");
  async function addJourney(e) {
    e.preventDefault();

    const form = new FormData(e.target);

    const newJourney = {
      from_station: form.get("from"),
      to_station: form.get("to"),
      train1: form.get("train1"),
      train2: form.get("train2"),
      junction: form.get("junction"),
      date: form.get("date"),
      buffer: Number(form.get("buffer"))
    };

    try {
      setLoading(true);
      setError("");

      const response = await axios.post(
        "http://127.0.0.1:8000/journeys",
        newJourney
      );

      const data = response.data.journey;

      setJourney({
        from: data.from_station,
        to: data.to_station,
        train1: data.train1,
        train2: data.train2,
        junction: data.junction,
        date: data.date,
        buffer: data.buffer
      });

      e.target.reset();

    } catch (err) {
      setError("Unable to add journey. Please check your backend server.");
    }

    setLoading(false);
  }

  async function checkRisk() {
    if (!journey) return;
  
    try {
      setRiskLoading(true);
      setRiskError("");
  
      const response = await axios.post(
        "http://127.0.0.1:8000/predict-risk",
        {
          buffer: journey.buffer,
          delay: Number(delay)
        }
      );
  
      setRisk(response.data);
  
    } catch (err) {
      setRiskError("Unable to calculate risk. Check backend server.");
    }
  
    setRiskLoading(false);
  }
  async function checkRake() {
    try {
      setRakeLoading(true);
      setRakeError("");
      setRakeResult(null);
  
      const response = await axios.post(
        "http://127.0.0.1:8000/rake-analysis",
        {
          incoming_arrival: incomingArrival,
          scheduled_departure: scheduledDeparture,
          turnaround: Number(turnaround)
        }
      );
  
      setRakeResult(response.data);
  
    } catch (err) {
      setRakeError("Unable to calculate rake delay. Check backend server.");
    }
  
    setRakeLoading(false);
  }
  async function checkCompleteRisk() {
    if (!journey) return;
  
    try {
      setCompleteLoading(true);
      setRakeError("");
      setCompleteResult(null);
  
      const response = await axios.post(
        "http://127.0.0.1:8000/complete-risk-analysis",
        {
          buffer: journey.buffer,
          incoming_arrival: incomingArrival,
          scheduled_departure: scheduledDeparture,
          turnaround: Number(turnaround)
        }
      );
  
      setCompleteResult(response.data);
  
    } catch (err) {
      setRakeError("Unable to calculate complete risk. Check backend.");
    }
  
    setCompleteLoading(false);
  }

  
  return (
    <div className="app">

      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">🚆</span>
          <span>Fog<span className="logo-highlight">Mode</span></span>
        </div>

        <div className="nav-links">
          <a href="#dashboard">Dashboard</a>
          <a href="#journey">My Journey</a>
          <a href="#about">About</a>
        </div>

        <button className="profile-button">Passenger</button>
      </nav>

      <main className="container" id="dashboard">

        <section className="welcome">
          <div>
            <p className="small-heading">SMART RAILWAY TRAVEL ASSISTANT</p>
            <h1>
              Travel smarter.<br />
              <span>Avoid missed connections.</span>
            </h1>
            <p className="welcome-text">
              Stay prepared for fog-related train delays.
              Plan your journey and check your connection risk.
            </p>

            <a href="#journey" className="primary-button">
              + Plan My Journey
            </a>
          </div>

          <div className="train-image">🚆</div>
        </section>

        <section className="stats">
          <div className="stat-card">
            <div className="stat-icon blue">🚆</div>
            <p>Tracked Journeys</p>
            <h2>{journey ? "1" : "0"}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">⏱️</div>
            <p>Connection Buffer</p>
            <h2>{journey ? `${journey.buffer} min` : "--"}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">🛡️</div>
            <p>Journey Status</p>
            <h2 className="status-text">
              {journey ? "Added" : "Not Started"}
            </h2>
          </div>
        </section>

        <section className="section" id="journey">
          <div className="section-heading">
            <div>
              <p className="small-heading">GET STARTED</p>
              <h2>Plan Your Journey</h2>
              <p>Add your connecting train details below.</p>
            </div>
          </div>

          <form className="journey-form" onSubmit={addJourney}>

            <div className="form-grid">

              <div className="form-group">
                <label>Starting Station</label>
                <input name="from" placeholder="e.g. Mumbai" required />
              </div>

              <div className="form-group">
                <label>Destination Station</label>
                <input name="to" placeholder="e.g. Delhi" required />
              </div>

              <div className="form-group">
                <label>First Train Number</label>
                <input name="train1" placeholder="e.g. 12137" required />
              </div>

              <div className="form-group">
                <label>Connecting Train Number</label>
                <input name="train2" placeholder="e.g. 12627" required />
              </div>

              <div className="form-group">
                <label>Connecting Station</label>
                <input name="junction" placeholder="e.g. Bhopal" required />
              </div>

              <div className="form-group">
                <label>Travel Date</label>
                <input type="date" name="date" required />
              </div>

              <div className="form-group">
                <label>Minimum Connection Buffer (minutes)</label>
                <input
                  type="number"
                  name="buffer"
                  min="1"
                  placeholder="e.g. 45"
                  required
                />
              </div>

            </div>

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? "Adding Journey..." : "Add My Journey →"}
            </button>

            {error && <p style={{ color: "red" }}>{error}</p>}

          </form>
        </section>

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="small-heading">YOUR TRAVEL DETAILS</p>
              <h2>Journey Status</h2>
            </div>
          </div>

          {journey ? (
            <div className="journey-card">

              <div className="journey-top">
                <h3>{journey.from} → {journey.to}</h3>
                <span className="added-label">Journey Added</span>
              </div>

              <div className="journey-details">
                <p><strong>First Train:</strong> {journey.train1}</p>
                <p><strong>Connecting Train:</strong> {journey.train2}</p>
                <p><strong>Junction:</strong> {journey.junction}</p>
                <p><strong>Travel Date:</strong> {journey.date}</p>
                <p><strong>Minimum Buffer:</strong> {journey.buffer} minutes</p>
              </div>

              <p className="demo-note">
  Your journey is saved in the database. Fog Mode uses
  simulated delay data to calculate your connection risk.
</p>

              <div className="risk-check">

<h3>Check Connection Risk</h3>

<label>Simulated Train Delay (minutes)</label>

<input
  type="number"
  min="0"
  value={delay}
  onChange={(e) => setDelay(e.target.value)}
/>

<button
  type="button"
  className="submit-button"
  onClick={checkRisk}
  disabled={riskLoading}
>
  {riskLoading ? "Checking..." : "Check Connection Risk"}
</button>

{riskError && (
  <p style={{ color: "red" }}>{riskError}</p>
)}

{risk && (
  <div>
    <h3>Connection Risk Result</h3>

    <p>
      Simulated Delay: {risk.simulated_delay} minutes
    </p>

    <p>
      Remaining Buffer: {risk.remaining_buffer} minutes
    </p>

    <h2>Risk Level: {risk.risk_level}</h2>
  </div>
)}

</div>

            </div>
          ) : (
            <div className="empty-card">
              <div className="empty-icon">🛤️</div>
              <h3>No journey added yet</h3>
              <p>Add your train details to get started with Fog Mode.</p>
            </div>
          )}
        </section>

        <section className="section">
  <div className="section-heading">
    <div>
      <p className="small-heading">RAKE TURNAROUND</p>
      <h2>Rake Delay Analysis</h2>
      <p>Estimate outgoing train delays using turnaround time.</p>
    </div>
  </div>

  <div className="journey-form">
    <div className="form-grid">

      <div className="form-group">
        <label>Incoming Train Arrival</label>
        <input
          type="datetime-local"
          value={incomingArrival}
          onChange={(e) => setIncomingArrival(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Scheduled Outgoing Departure</label>
        <input
          type="datetime-local"
          value={scheduledDeparture}
          onChange={(e) => setScheduledDeparture(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Minimum Turnaround (minutes)</label>
        <input
          type="number"
          min="0"
          value={turnaround}
          onChange={(e) => setTurnaround(e.target.value)}
        />
      </div>

    </div>

    <button
  type="button"
  className="submit-button"
  onClick={checkCompleteRisk}
  disabled={completeLoading || !journey}
>
  {completeLoading ? "Calculating..." : "Calculate Complete Risk"}
</button>

    {rakeError && (
      <p style={{ color: "red" }}>{rakeError}</p>
    )}

{completeResult && (
  <div className="journey-card">

    <h3>Complete Risk Analysis</h3>

    <h4>Rake Analysis</h4>

    <p>
      Scheduled Departure:{" "}
      {completeResult.rake_analysis.scheduled_departure}
    </p>

    <p>
      Estimated Departure:{" "}
      {completeResult.rake_analysis.estimated_departure}
    </p>

    <p>
      Outgoing Delay:{" "}
      {completeResult.rake_analysis.outgoing_delay} minutes
    </p>

    <hr />

    <h4>Passenger Connection Risk</h4>

    <p>
      Original Buffer: {journey.buffer} minutes
    </p>

    <p>
      Remaining Buffer:{" "}
      {completeResult.connection_risk.remaining_buffer} minutes
    </p>

    <h2>
      Risk Level: {completeResult.connection_risk.risk_level}
    </h2>

  </div>
)}
  </div>
</section>


        <section className="about-section" id="about">
          <h2>Why Fog Mode?</h2>
          <p>
            Fog Mode aims to predict train delay impacts on connecting
            journeys and help passengers prepare before missing their
            next train.
          </p>
        </section>

      </main>

      <footer>
        <p>© 2026 Fog Mode | Smart Railway Travel Assistant</p>
      </footer>

    </div>
  );
}

export default App;
