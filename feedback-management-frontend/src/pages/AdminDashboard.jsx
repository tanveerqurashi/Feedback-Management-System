import { Link } from "react-router-dom";
import { logout } from "../utils/auth";
import { useEffect, useState } from "react";
import API from "../api/api";

function AdminDashboard() {
  const [forms, setForms] = useState([]);
  const [responses, setResponses] = useState([]);
  const [averageRating, setAverageRating] = useState("N/A");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const formsResponse = await API.get("/forms");
      setForms(formsResponse.data);

      // Get responses for every form
      const responseLists = await Promise.all(
        formsResponse.data.map(async (form) => {
          try {
            const response = await API.get(
              `/responses/form/${form.id}`
            );
            return response.data;
          } catch (error) {
            console.error(
              `Could not load responses for form ${form.id}`,
              error
            );
            return [];
          }
        })
      );

      const allResponses = responseLists.flat();
      setResponses(allResponses);

      // Calculate average rating from answers
      let totalRatingSum = 0;
      let ratingCount = 0;

      for (const resp of allResponses) {
        try {
          const ansRes = await API.get(`/responses/${resp.id}/answers`);
          ansRes.data.forEach((ans) => {
            const val = parseFloat(ans.answer || ans.answerText);
            if (!isNaN(val) && val >= 1 && val <= 5) {
              totalRatingSum += val;
              ratingCount++;
            }
          });
        } catch (err) {
          // ignore if answers fail for a response
        }
      }

      if (ratingCount > 0) {
        setAverageRating((totalRatingSum / ratingCount).toFixed(1) + " / 5");
      }

    } catch (error) {
      console.error("Dashboard API Error:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    } finally {
      setLoading(false);
    }
  };

  const activeForms = forms.filter(
    (form) =>
      form.status &&
      form.status.toUpperCase() === "ACTIVE"
  ).length;

  const totalForms = forms.length;
  const totalResponses = responses.length;

  const getFormName = (formId) => {
    const form = forms.find(
      (item) => item.id === formId
    );
    return form ? form.title : `Form #${formId}`;
  };

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getUserDisplay = (response) => {
    if (response.anonymous) {
      return {
        name: "Anonymous User",
        email: "Anonymous",
        initials: "AU",
      };
    }

    return {
      name:
        response.userName ||
        response.name ||
        `User #${response.userId || ""}`,
      email:
        response.userEmail ||
        response.email ||
        "-",
      initials: "U",
    };
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <main className="dashboard-main">
          <h1>Loading Dashboard...</h1>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          Feedback<span>Hub</span>
        </div>

        <nav className="sidebar-nav">
          <Link
            to="/admin/dashboard"
            className="nav-item active"
          >
            <span>▦</span>
            Dashboard
          </Link>

          <Link
            to="/admin/feedback-forms"
            className="nav-item"
          >
            <span>☷</span>
            Feedback Forms
          </Link>

          <Link
            to="/admin/create-feedback"
            className="nav-item"
          >
            <span>＋</span>
            Create Form
          </Link>

          <Link
            to="/admin/analytics"
            className="nav-item"
          >
            <span>◈</span>
            Analytics
          </Link>

          <Link
            to="/admin/reports"
            className="nav-item"
          >
            <span>▤</span>
            Reports
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="profile-avatar">
              A
            </div>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>

          <button
            type="button"
            className="logout-btn"
            onClick={logout}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <main className="dashboard-main">
        {/* TOPBAR */}
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>
              Welcome back, Admin. Here's what's
              happening today.
            </p>
          </div>

          <Link
            to="/admin/create-feedback"
            className="create-btn"
          >
            + Create Feedback
          </Link>
        </header>

        {/* STATISTICS */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon blue">
              📝
            </div>
            <div>
              <p>Total Forms</p>
              <h2>{totalForms}</h2>
              <span className="positive">
                Feedback forms created
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">
              👥
            </div>
            <div>
              <p>Total Responses</p>
              <h2>{totalResponses}</h2>
              <span className="positive">
                Responses received
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon yellow">
              ★
            </div>
            <div>
              <p>Average Rating</p>
              <h2>{averageRating}</h2>
              <span className="neutral">
                Based on submitted ratings
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple">
              ◉
            </div>
            <div>
              <p>Active Forms</p>
              <h2>{activeForms}</h2>
              <span className="neutral">
                Currently accepting responses
              </span>
            </div>
          </div>
        </section>

        {/* DASHBOARD GRID */}
        <section className="dashboard-grid">
          {/* SATISFACTION */}
          <div className="dashboard-card satisfaction-card">
            <div className="card-title">
              <div>
                <h3>Feedback Overview</h3>
                <p>Current system statistics</p>
              </div>
            </div>

            <div className="satisfaction-content">
              <div className="satisfaction-score">
                <div className="score-circle">
                  <strong>{totalResponses}</strong>
                  <span>Responses</span>
                </div>
              </div>

              <div className="rating-bars">
                <div className="rating-row">
                  <span>Forms</span>
                  <div className="rating-progress">
                    <div
                      style={{
                        width:
                          totalForms > 0
                            ? "100%"
                            : "0%",
                      }}
                    />
                  </div>
                  <span>{totalForms}</span>
                </div>

                <div className="rating-row">
                  <span>Active</span>
                  <div className="rating-progress">
                    <div
                      style={{
                        width:
                          totalForms > 0
                            ? `${(
                              (activeForms /
                                totalForms) *
                              100
                            )}%`
                            : "0%",
                      }}
                    />
                  </div>
                  <span>{activeForms}</span>
                </div>

                <div className="rating-row">
                  <span>Responses</span>
                  <div className="rating-progress">
                    <div
                      style={{
                        width:
                          totalResponses > 0
                            ? "100%"
                            : "0%",
                      }}
                    />
                  </div>
                  <span>{totalResponses}</span>
                </div>
              </div>
            </div>
          </div>

          {/* QUICK ACTIONS */}
          <div className="dashboard-card">
            <div className="card-title">
              <div>
                <h3>Quick Actions</h3>
                <p>Common tasks</p>
              </div>
            </div>

            <div className="quick-actions">
              <Link to="/admin/create-feedback">
                <span>＋</span>
                <div>
                  <strong>Create Feedback Form</strong>
                  <small>Start a new survey</small>
                </div>
              </Link>

              <Link to="/admin/feedback-forms">
                <span>☷</span>
                <div>
                  <strong>Manage Forms</strong>
                  <small>View and edit forms</small>
                </div>
              </Link>

              <Link to="/admin/analytics">
                <span>◈</span>
                <div>
                  <strong>View Analytics</strong>
                  <small>Analyze responses</small>
                </div>
              </Link>

              <Link to="/admin/reports">
                <span>▤</span>
                <div>
                  <strong>Generate Report</strong>
                  <small>Export feedback data</small>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* RECENT FEEDBACK */}
        <section className="dashboard-card recent-feedback">
          <div className="card-title">
            <div>
              <h3>Recent Feedback</h3>
              <p>Latest responses received</p>
            </div>
            <Link to="/admin/analytics">
              View All →
            </Link>
          </div>

          <div className="feedback-table">
            <div className="table-header">
              <span>User</span>
              <span>Feedback Form</span>
              <span>Response ID</span>
              <span>Date</span>
            </div>

            {responses.length === 0 ? (
              <div className="table-row">
                <span>No feedback responses yet.</span>
              </div>
            ) : (
              responses
                .slice()
                .sort(
                  (a, b) =>
                    new Date(b.submittedAt) -
                    new Date(a.submittedAt)
                )
                .slice(0, 5)
                .map((response) => {
                  const user = getUserDisplay(response);
                  return (
                    <div
                      className="table-row"
                      key={response.id}
                    >
                      <div className="user-info">
                        <div className="user-avatar">
                          {user.initials}
                        </div>
                        <div>
                          <strong>{user.name}</strong>
                          <small>{user.email}</small>
                        </div>
                      </div>

                      <span>
                        {getFormName(response.formId)}
                      </span>

                      <span>#{response.id}</span>

                      <span>
                        {formatDate(response.submittedAt)}
                      </span>
                    </div>
                  );
                })
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;