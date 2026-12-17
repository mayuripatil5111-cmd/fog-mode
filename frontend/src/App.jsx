
import { useState } from "react";
import "./App.css";

function App() {
  const [journey, setJourney] = useState(null);

  function addJourney(e) {
    e.preventDefault();

    const form = new FormData(e.target);

    const newJourney = {
      from: form.get("from"),
      to: form.get("to"),
      train1: form.get("train1"),
      train2: form.get("train2"),
      junction: form.get("junction"),
      date: form.get("date"),
      buffer: form.get("buffer")
    };

    setJourney(newJourney);
    e.target.reset();
  }

  return (
    <div className="app">

      {/* Navigation */}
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

      {/* Main Dashboard */}
      <main className="container" id="dashboard">

        <section className="welcome">
          <div>
            <p className="small-heading">SMART RAILWAY TRAVEL ASSISTANT</p>
            <h1>Travel smarter.<br />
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

        {/* Information Cards */}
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

        {/* Journey Form */}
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

            <button type="submit" className="submit-button">
              Add My Journey →
            </button>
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
                Your journey details are currently stored in this page only.
                Delay prediction and connection-risk monitoring will be
                connected in a later development step.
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

        {/* About */}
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
