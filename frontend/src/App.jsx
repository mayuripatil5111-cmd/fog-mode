
import { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
                Journey details are successfully received from the Python
                backend. Permanent database storage and delay prediction
                will be added in later steps.
              </p>

            </div>
          ) : (
            <div className="empty-card">
              <div className="empty-icon">🛤️</div>
              <h3>No journey added yet</h3>
              <p>Add your train details to get started with Fog Mode.</p>
            </div>
          )}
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
