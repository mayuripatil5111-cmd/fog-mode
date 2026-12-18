
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [journey, setJourney] = useState(null);
  const [journeys, setJourneys] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [completeResult, setCompleteResult] = useState(null);
  const [completeLoading, setCompleteLoading] = useState(false);

  const [incomingArrival, setIncomingArrival] = useState(
    "2026-12-20T09:30"
  );

  const [scheduledDeparture, setScheduledDeparture] = useState(
    "2026-12-20T10:00"
  );

  const [turnaround, setTurnaround] = useState(45);
  const [rakeError, setRakeError] = useState("");
// Fog Simulation
const [fogLevel, setFogLevel] = useState("clear");
const [fogResult, setFogResult] = useState(null);
const [fogLoading, setFogLoading] = useState(false);
const [fogError, setFogError] = useState("");
const [notifications, setNotifications] = useState([]);


  // Fetch journey history
  async function fetchJourneys() {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/journeys"
      );

      setJourneys(response.data);
    } catch (err) {
      setHistoryError("Unable to load journey history.");
    } finally {
      setHistoryLoading(false);
    }
  }

  // Load history when dashboard opens
  useEffect(() => {
    fetchJourneys();
  }, []);

  // Add Journey
  async function addJourney(e) {
    e.preventDefault();

    const form = new FormData(e.target);

    const newJourney = {
      from_station: form.get("from").trim(),
      to_station: form.get("to").trim(),
      train1: form.get("train1").trim(),
      train2: form.get("train2").trim(),
      junction: form.get("junction").trim(),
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

      setCompleteResult(null);

      e.target.reset();

      // Refresh journey history
      await fetchJourneys();

    } catch (err) {
      setError(
        "Unable to add journey. Please check your backend server."
      );
    } finally {
      setLoading(false);
    }
  }

  // Complete Rake and Passenger Connection Risk Analysis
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
          turnaround: Number(turnaround),
          fog_level: fogLevel
        }
      );

      setCompleteResult(response.data);
      if (response.data.connection_risk.risk_level === "HIGH") {
        setNotifications([
          {
            message: "Your connecting train is at HIGH risk!",
            fog: response.data.fog_analysis.fog_level,
            delay: response.data.fog_analysis.simulated_delay
          }
        ]);
      } else {
        setNotifications([]);
      }

    } catch (err) {
      setRakeError(
        "Unable to calculate complete risk. Check backend."
      );
    } finally {
      setCompleteLoading(false);
    }
  }
// Simulate Fog Delay
async function handleFogSimulation() {
  try {
    setFogLoading(true);
    setFogError("");
    setFogResult(null);

    const response = await axios.post(
      "http://127.0.0.1:8000/simulate-fog",
      {
        fog_level: fogLevel
      }
    );

    setFogResult(response.data);

  } catch (err) {
    setFogError("Unable to simulate fog delay. Check backend.");
  } finally {
    setFogLoading(false);
  }
}

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">🚆</span>
          <span>
            Fog<span className="logo-highlight">Mode</span>
          </span>
        </div>

        <div className="nav-links">
          <a href="#dashboard">Dashboard</a>
          <a href="#journey">My Journey</a>
          <a href="#history">Journey History</a>
          <a href="#about">About</a>
        </div>

        <button className="profile-button">
          Passenger
        </button>
      </nav>

      <main className="container" id="dashboard">

        {/* Welcome Section */}
        <section className="welcome">
          <div>
            <p className="small-heading">
              SMART RAILWAY TRAVEL ASSISTANT
            </p>

            <h1>
              Travel smarter.
              <br />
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

        {/* Statistics */}
        <section className="stats">

          <div className="stat-card">
            <div className="stat-icon blue">🚆</div>
            <p>Tracked Journeys</p>
            <h2>{journeys.length}</h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">⏱️</div>
            <p>Connection Buffer</p>
            <h2>
              {journey ? `${journey.buffer} min` : "--"}
            </h2>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">🛡️</div>
            <p>Journey Status</p>
            <h2 className="status-text">
              {journey ? "Added" : "Not Started"}
            </h2>
          </div>

        </section>

        {/* Plan Journey Section */}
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
                <input
                  name="from"
                  placeholder="e.g. Mumbai"
                  required
                />
              </div>

              <div className="form-group">
                <label>Destination Station</label>
                <input
                  name="to"
                  placeholder="e.g. Delhi"
                  required
                />
              </div>

              <div className="form-group">
                <label>First Train Number</label>
                <input
                  name="train1"
                  placeholder="e.g. 12137"
                  required
                />
              </div>

              <div className="form-group">
                <label>Connecting Train Number</label>
                <input
                  name="train2"
                  placeholder="e.g. 12627"
                  required
                />
              </div>

              <div className="form-group">
                <label>Connecting Station</label>
                <input
                  name="junction"
                  placeholder="e.g. Bhopal"
                  required
                />
              </div>

              <div className="form-group">
                <label>Travel Date</label>
                <input
                  type="date"
                  name="date"
                  required
                />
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

            {error && (
              <p style={{ color: "red" }}>{error}</p>
            )}

          </form>
        </section>

        {/* Journey Status */}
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
                <h3>
                  {journey.from} → {journey.to}
                </h3>

                <span className="added-label">
                  Journey Added
                </span>
              </div>

              <div className="journey-details">
                <p>
                  <strong>First Train:</strong> {journey.train1}
                </p>

                <p>
                  <strong>Connecting Train:</strong> {journey.train2}
                </p>

                <p>
                  <strong>Junction:</strong> {journey.junction}
                </p>

                <p>
                  <strong>Travel Date:</strong> {journey.date}
                </p>

                <p>
                  <strong>Minimum Buffer:</strong> {journey.buffer} minutes
                </p>
              </div>

              <p className="demo-note">
                Your journey is saved in the database. Fog Mode uses
                simulated delay data to calculate your connection risk.
              </p>

            </div>

          ) : (

            <div className="empty-card">
              <div className="empty-icon">🛤️</div>
              <h3>No journey added yet</h3>
              <p>
                Add your train details to get started with Fog Mode.
              </p>
            </div>

          )}

        </section>

        {/* Journey History */}
        <section className="section" id="history">

          <div className="section-heading">
            <div>
              <p className="small-heading">YOUR SAVED JOURNEYS</p>
              <h2>Journey History</h2>
              <p>View all your previously added journeys.</p>
            </div>

            <button
              className="submit-button"
              type="button"
              onClick={fetchJourneys}
              disabled={historyLoading}
            >
              {historyLoading ? "Loading..." : "Refresh History"}
            </button>
          </div>

          {historyLoading && (
            <p>Loading your journey history...</p>
          )}

          {historyError && (
            <p style={{ color: "red" }}>{historyError}</p>
          )}

          {!historyLoading && !historyError && journeys.length === 0 && (
            <div className="empty-card">
              <div className="empty-icon">🚆</div>
              <h3>No journey history found</h3>
              <p>Add a journey to see it here.</p>
            </div>
          )}

          {!historyLoading && journeys.length > 0 && (
            <div className="journey-history-list">

              {journeys.map((item) => (
                <div className="journey-card" key={item.id}>

                  <div className="journey-top">
                    <h3>
                      {item.from_station} → {item.to_station}
                    </h3>

                    <span className="added-label">
                      Saved
                    </span>
                  </div>

                  <div className="journey-details">

                    <p>
                      <strong>First Train:</strong> {item.train1}
                    </p>

                    <p>
                      <strong>Connecting Train:</strong> {item.train2}
                    </p>

                    <p>
                      <strong>Junction:</strong> {item.junction}
                    </p>

                    <p>
                      <strong>Travel Date:</strong> {item.date}
                    </p>

                    <p>
                      <strong>Minimum Buffer:</strong> {item.buffer} minutes
                    </p>

                    <p>
                      <strong>Journey ID:</strong> {item.id}
                    </p>

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>


{/* Fog Delay Simulation */}
<section className="section" id="fog-simulation">

  <div className="section-heading">
    <div>
      <p className="small-heading">FOG CONDITION CHECK</p>
      <h2>Fog Delay Simulation</h2>
      <p>Select a fog condition to estimate the possible train delay.</p>
    </div>
  </div>

  <div className="journey-form">

    <div className="form-group">
      <label>Select Fog Condition</label>

      <select
        value={fogLevel}
        onChange={(e) => {
          setFogLevel(e.target.value);
          setFogResult(null);
        }}
      >
        <option value="clear">Clear</option>
        <option value="light">Light Fog</option>
        <option value="moderate">Moderate Fog</option>
        <option value="dense">Dense Fog</option>
      </select>
    </div>

    <button
      type="button"
      className="submit-button"
      onClick={handleFogSimulation}
      disabled={fogLoading}
    >
      {fogLoading ? "Simulating..." : "Simulate Fog Delay"}
    </button>

    {fogError && (
      <p style={{ color: "red" }}>{fogError}</p>
    )}

    {fogResult && (
      <div className="journey-card">
        <h3>Fog Simulation Result</h3>

        <p>
          <strong>Fog Condition:</strong> {fogResult.fog_level}
        </p>

        <h2>
          Estimated Delay: {fogResult.simulated_delay} minutes
        </h2>

        <p className="demo-note">
          {fogResult.message}
        </p>
      </div>
    )}

  </div>
</section>


        {/* Complete Risk Analysis */}
        <section className="section">

          <div className="section-heading">
            <div>
              <p className="small-heading">RAKE TURNAROUND</p>
              <h2>Complete Risk Analysis</h2>
              <p>
                Estimate outgoing train delays and passenger
                connection risk.
              </p>
            </div>
          </div>

          <div className="journey-form">

            <div className="form-grid">

              <div className="form-group">
                <label>Incoming Train Arrival</label>

                <input
                  type="datetime-local"
                  value={incomingArrival}
                  onChange={(e) =>
                    setIncomingArrival(e.target.value)
                  }
                />
              </div>

              <div className="form-group">
                <label>Scheduled Outgoing Departure</label>

                <input
                  type="datetime-local"
                  value={scheduledDeparture}
                  onChange={(e) =>
                    setScheduledDeparture(e.target.value)
                  }
                />
              </div>

              <div className="form-group">
                <label>Minimum Turnaround (minutes)</label>

                <input
                  type="number"
                  min="0"
                  value={turnaround}
                  onChange={(e) =>
                    setTurnaround(e.target.value)
                  }
                />
              </div>

            </div>

            <button
              type="button"
              className="submit-button"
              onClick={checkCompleteRisk}
              disabled={completeLoading || !journey}
            >
              {completeLoading
                ? "Calculating..."
                : "Calculate Complete Risk"}
            </button>

            {rakeError && (
              <p style={{ color: "red" }}>{rakeError}</p>
            )}

            {/* Complete Analysis Result */}
            {completeResult && (

              <div className="journey-card">

                <h3>Complete Risk Analysis</h3>

                <h4>Rake Analysis</h4>
                <h4>Fog Analysis</h4>

<p>
  Fog Condition:{" "}
  {completeResult.fog_analysis.fog_level}
</p>

<p>
  Fog Simulated Delay:{" "}
  {completeResult.fog_analysis.simulated_delay} minutes
</p>

<hr />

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
                  Risk Level:{" "}
                  {completeResult.connection_risk.risk_level}
                </h2>

                {completeResult.connection_risk.risk_level === "HIGH" && (
                  <div className="high-risk-alert">
                    <h3>⚠️ Connection at High Risk!</h3>

                    <p>
                      Your connecting train may be missed.
                      Please check alternative travel options.
                    </p>
                  </div>
                )}

              </div>

            )}

          </div>
        </section>

{/* Passenger Notifications */}
<section className="section" id="notifications">

  <div className="section-heading">
    <div>
      <p className="small-heading">PASSENGER ALERTS</p>
      <h2>Passenger Notifications</h2>
      <p>Important updates about your connecting journey.</p>
    </div>
  </div>

  {notifications.length === 0 ? (
    <div className="empty-card">
      <h3>No new notifications</h3>
      <p>Notifications will appear when a high-risk journey is detected.</p>
    </div>
  ) : (
    notifications.map((item, index) => (
      <div className="high-risk-alert" key={index}>
        <h3>⚠️ High-Risk Journey Alert!</h3>

        <p>{item.message}</p>

        <p>
          <strong>Fog Condition:</strong> {item.fog}
        </p>

        <p>
          <strong>Simulated Delay:</strong> {item.delay} minutes
        </p>

        <p>Please check alternative travel options.</p>
      </div>
    ))
  )}

</section>

{/* Alternative Journey Suggestions */}
<section className="section" id="alternatives">

  <div className="section-heading">
    <div>
      <p className="small-heading">BACKUP TRAVEL PLAN</p>
      <h2>Alternative Journey Suggestions</h2>
      <p>Possible actions to consider when your connection is at risk.</p>
    </div>
  </div>

  {completeResult &&
   completeResult.connection_risk.risk_level === "HIGH" ? (

    <div className="journey-card">

      <h3>⚠️ Your Journey Needs Attention</h3>

      <div className="journey-details">
        <p>1. Check an earlier connecting train.</p>
        <p>2. Explore another connecting route.</p>
        <p>3. Contact railway enquiry before changing your journey.</p>
      </div>

      <p className="demo-note">
        These are demo suggestions only. Train schedules and
        seat availability are not verified.
      </p>

    </div>

  ) : (

    <div className="empty-card">
      <h3>No alternative journey needed right now.</h3>
      <p>Suggestions will appear when your connection risk is HIGH.</p>
    </div>

  )}

</section>


        {/* About Section */}
        <section className="about-section" id="about">
          <h2>Why Fog Mode?</h2>

          <p>
            Fog Mode aims to predict train delay impacts on connecting
            journeys and help passengers prepare before missing their
            next train.
          </p>
        </section>

      </main>

      {/* Footer */}
      <footer>
        <p>© 2026 Fog Mode | Smart Railway Travel Assistant</p>
      </footer>

    </div>
  );
}

export default App;
