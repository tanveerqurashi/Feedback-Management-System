import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api/api";

function FeedbackForms() {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Forms");

  useEffect(() => {
    loadForms();
  }, []);

  const loadForms = async () => {
    try {
      setLoading(true);
      const response = await API.get("/forms");
      const formsData = response.data;

      // Fetch questions and responses count for each form
      const formsWithCounts = await Promise.all(
        formsData.map(async (form) => {
          let questionsCount = 0;
          let responsesCount = 0;

          try {
            const qRes = await API.get(`/questions/form/${form.id}`);
            questionsCount = qRes.data.length;
          } catch (err) {
            // ignore if none found
          }

          try {
            const rRes = await API.get(`/responses/form/${form.id}`);
            responsesCount = rRes.data.length;
          } catch (err) {
            // ignore if none found
          }

          return {
            ...form,
            questionsCount,
            responsesCount,
          };
        })
      );

      setForms(formsWithCounts);
    } catch (error) {
      console.error("Failed to load feedback forms:", error);
      if (error.response?.status === 401) {
        localStorage.clear();
        window.location.href = "/login";
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this form?")) return;

    try {
      await API.delete(`/forms/${id}`);
      setForms(forms.filter((form) => form.id !== id));
    } catch (error) {
      console.error("Failed to delete form:", error);
      alert(error.response?.data?.message || "Could not delete form.");
    }
  };

  const filteredForms = forms.filter((form) => {
    const matchesSearch =
      form.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      form.description?.toLowerCase().includes(searchQuery.toLowerCase());

    if (statusFilter === "Active") {
      return matchesSearch && form.status?.toUpperCase() === "ACTIVE";
    }
    if (statusFilter === "Closed") {
      return matchesSearch && form.status?.toUpperCase() === "CLOSED";
    }
    return matchesSearch;
  });

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  if (loading) {
    return (
      <div className="dashboard-layout">
        <main className="dashboard-main">
          <h1>Loading Feedback Forms...</h1>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          Feedback<span>Hub</span>
        </div>

        <nav className="sidebar-nav">
          <Link to="/admin/dashboard" className="nav-item">
            <span>▦</span>
            Dashboard
          </Link>
          <Link to="/admin/feedback-forms" className="nav-item active">
            <span>☷</span>
            Feedback Forms
          </Link>
          <Link to="/admin/create-feedback" className="nav-item">
            <span>＋</span>
            Create Form
          </Link>
          <Link to="/admin/analytics" className="nav-item">
            <span>◈</span>
            Analytics
          </Link>
          <Link to="/admin/reports" className="nav-item">
            <span>▤</span>
            Reports
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Admin</strong>
              <small>Administrator</small>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Feedback Forms</h1>
            <p>Create and manage all your feedback forms.</p>
          </div>
          <Link to="/admin/create-feedback" className="create-btn">
            + Create Form
          </Link>
        </header>

        {/* Search and Filter */}
        <div className="forms-toolbar">
          <div className="search-box">
            🔍
            <input
              type="text"
              placeholder="Search feedback forms..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Forms</option>
            <option>Active</option>
            <option>Closed</option>
          </select>
        </div>

        {/* Forms Grid */}
        <div className="forms-grid">
          {filteredForms.length === 0 ? (
            <div className="no-forms-msg">
              <p>No feedback forms found.</p>
            </div>
          ) : (
            filteredForms.map((form) => (
              <div className="form-card" key={form.id}>
                <div className="form-card-top">
                  <div className="form-icon">📝</div>
                  <span
                    className={`status ${
                      form.status?.toUpperCase() === "ACTIVE"
                        ? "status-active"
                        : "status-closed"
                    }`}
                  >
                    {form.status || "Active"}
                  </span>
                </div>

                <h3>{form.title}</h3>
                <p className="form-description">{form.description}</p>

                <div className="form-stats">
                  <div>
                    <strong>{form.questionsCount || 0}</strong>
                    <span>Questions</span>
                  </div>
                  <div>
                    <strong>{form.responsesCount || 0}</strong>
                    <span>Responses</span>
                  </div>
                </div>

                <div className="form-card-footer">
                  <Link
                    to="/admin/analytics"
                    className="outline-action"
                    style={{ textAlign: "center", textDecoration: "none" }}
                  >
                    View
                  </Link>
                  <button
                    className="delete-action"
                    onClick={() => handleDelete(form.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default FeedbackForms;