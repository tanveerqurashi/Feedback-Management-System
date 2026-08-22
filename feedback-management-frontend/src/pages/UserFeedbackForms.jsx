import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";
import { logout } from "../utils/auth";

function UserFeedbackForms() {
  const navigate = useNavigate();

  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/forms");

      console.log("Forms received:", response.data);

      // Only show active forms to users
      const activeForms = response.data.filter(
        (form) =>
          !form.status ||
          form.status.toUpperCase() === "ACTIVE"
      );

      setForms(activeForms);
    } catch (err) {
      console.error("Failed to load forms:", err);

      if (err.response?.status === 401) {
        logout();
        return;
      }

      if (err.response?.status === 403) {
        setError("You are not authorized to view feedback forms.");
        return;
      }

      setError("Unable to load feedback forms.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="user-forms-page">

      {/* Header */}
      <header className="user-topbar">

        <Link to="/" className="user-logo">
          Feedback<span>Hub</span>
        </Link>

        <div className="user-menu">

          <span>
            Welcome, {localStorage.getItem("userName") || "User"}
          </span>

          <div className="user-top-avatar">
            {(localStorage.getItem("userName") || "U")
              .charAt(0)
              .toUpperCase()}
          </div>

          <button
            type="button"
            className="user-logout"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </header>


      {/* Main */}
      <main className="user-forms-main">

        <div className="user-page-heading">

          <div>

            <p className="section-label">
              FEEDBACK CENTER
            </p>

            <h1>Available Feedback Forms</h1>

            <p>
              Your feedback helps us improve our services and
              create a better experience.
            </p>

          </div>

        </div>


        {/* Loading */}
        {loading && (
          <div className="loading-message">
            Loading feedback forms...
          </div>
        )}


        {/* Error */}
        {!loading && error && (
          <div className="error-message">
            {error}
          </div>
        )}


        {/* No forms */}
        {!loading && !error && forms.length === 0 && (
          <div className="empty-message">
            <h2>No feedback forms available</h2>
            <p>
              There are currently no active feedback forms.
              Please check again later.
            </p>
          </div>
        )}


        {/* Forms */}
        {!loading && !error && forms.length > 0 && (

          <div className="user-forms-grid">

            {forms.map((form) => (

              <div
                className="user-form-card"
                key={form.id}
              >

                <div className="user-form-icon">
                  📝
                </div>

                <h2>
                  {form.title}
                </h2>

                <p>
                  {form.description ||
                    "Share your feedback and help us improve our services."}
                </p>

                <div className="user-form-info">

                  <span>
                    📋 Feedback Form
                  </span>

                  <span>
                    🟢 {form.status || "ACTIVE"}
                  </span>

                </div>

                <Link
                  to={`/feedback/${form.id}`}
                  className="start-feedback-btn"
                >
                  Give Feedback →
                </Link>

              </div>

            ))}

          </div>

        )}

      </main>

    </div>
  );
}

export default UserFeedbackForms;