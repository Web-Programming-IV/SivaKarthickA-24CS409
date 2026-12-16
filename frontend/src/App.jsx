import { useEffect, useState } from "react";

const MERN_STACK = [
  {
    letter: "M",
    name: "MongoDB",
    role: "Database",
    description:
      "Stores campus lost and found item reports and user accounts as flexible JSON-like documents.",
  },
  {
    letter: "E",
    name: "Express.js",
    role: "Backend Framework",
    description:
      "Provides clean REST API routes, middleware, and error handling on top of Node.js.",
  },
  {
    letter: "R",
    name: "React.js",
    role: "Frontend Library",
    description:
      "Builds a responsive, component-based user interface for students to report and search items.",
  },
  {
    letter: "N",
    name: "Node.js",
    role: "JavaScript Runtime",
    description:
      "Runs the Express backend server and executes JavaScript outside the web browser.",
  },
];

function App() {
  const [status, setStatus] = useState("checking");
  const [serverData, setServerData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  const checkBackendConnection = async () => {
    setStatus("checking");
    setErrorMessage("");

    try {
      const response = await fetch("/api/health");
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      setServerData(data);
      setStatus("connected");
    } catch (error) {
      setServerData(null);
      setErrorMessage(
        "Unable to reach the backend server. Make sure Express is running on http://localhost:5000."
      );
      setStatus("error");
    }
  };

  useEffect(() => {
    checkBackendConnection();
  }, []);

  return (
    <div className="page">
      <header className="navbar">
        <div className="container navbar-inner">
          <div className="brand">
            <span className="brand-badge">CLF</span>
            <span className="brand-title">Campus Lost &amp; Found Portal</span>
          </div>
          <span className="exp-pill">Experiment 1 • MERN Setup</span>
        </div>
      </header>

      <main className="container main-content">
        <section className="hero">
          <p className="hero-eyebrow">Web Programming IV • 24CS409</p>
          <h1>Find what you lost. Return what you found.</h1>
          <p className="hero-subtitle">
            A centralized campus portal where students can report misplaced
            belongings, browse found items, and reunite items with their owners.
          </p>
        </section>

        <section className="status-card" aria-live="polite">
          <div className="status-header">
            <div>
              <h2>Backend Connection Status</h2>
              <p className="status-endpoint">
                Endpoint: <code>GET /api/health</code>
              </p>
            </div>
            <span className={`status-badge status-${status}`}>
              {status === "checking" && "Checking..."}
              {status === "connected" && "Connected"}
              {status === "error" && "Disconnected"}
            </span>
          </div>

          {status === "connected" && serverData && (
            <div className="status-details">
              <p>
                <strong>Message:</strong> {serverData.message}
              </p>
              <p>
                <strong>Service:</strong> {serverData.service}
              </p>
              <p>
                <strong>Last Checked:</strong>{" "}
                {new Date(serverData.timestamp).toLocaleString()}
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="status-error">
              <p>{errorMessage}</p>
            </div>
          )}

          <button
            type="button"
            className="btn-primary"
            onClick={checkBackendConnection}
            disabled={status === "checking"}
          >
            {status === "checking" ? "Checking Connection..." : "Re-check Connection"}
          </button>
        </section>

        <section className="section">
          <h2 className="section-title">Technology Stack (MERN)</h2>
          <div className="grid">
            {MERN_STACK.map((item) => (
              <article key={item.name} className="card">
                <div className="card-letter">{item.letter}</div>
                <h3>{item.name}</h3>
                <p className="card-role">{item.role}</p>
                <p className="card-text">{item.description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>
            Campus Lost and Found Portal &bull; Built with the MERN Stack
            (Experiment 1)
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
