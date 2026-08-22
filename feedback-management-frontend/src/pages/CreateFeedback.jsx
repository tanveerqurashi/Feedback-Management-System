import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../api/api";

function CreateFeedback() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const [questions, setQuestions] = useState([
    {
      id: 1,
      text: "",
      type: "RATING",
      required: true,
      options: "Option 1, Option 2",
    },
  ]);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        text: "",
        type: "RATING",
        required: true,
        options: "Option 1, Option 2",
      },
    ]);
  };

  const removeQuestion = (id) => {
    if (questions.length === 1) {
      alert("At least one question is required.");
      return;
    }

    setQuestions(questions.filter((question) => question.id !== id));
  };

  const updateQuestion = (id, field, value) => {
    setQuestions(
      questions.map((question) =>
        question.id === id ? { ...question, [field]: value } : question
      )
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Create Form
      const formResponse = await API.post("/forms", {
        title,
        description,
        status: "ACTIVE",
      });

      const createdFormId = formResponse.data.id;

      // 2. Create Questions linked to this Form
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        await API.post("/questions", {
          formId: createdFormId,
          questionText: q.text,
          questionType: q.type,
          required: q.required,
          questionOrder: i + 1,
          options: q.options || "",
          status: "ACTIVE",
        });
      }

      alert("Feedback form and questions created successfully!");
      navigate("/admin/feedback-forms");
    } catch (error) {
      console.error("Failed to create feedback form:", error);
      alert(error.response?.data?.message || "Error creating feedback form.");
    } finally {
      setLoading(false);
    }
  };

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
          <Link to="/admin/feedback-forms" className="nav-item">
            <span>☷</span>
            Feedback Forms
          </Link>
          <Link to="/admin/create-feedback" className="nav-item active">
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
          <button
            className="logout-btn"
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
          >
            ↪ Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Create Feedback Form</h1>
            <p>Create a new survey and add questions.</p>
          </div>
        </header>

        <form className="create-form" onSubmit={handleSubmit}>
          {/* Basic Information */}
          <section className="dashboard-card">
            <div className="form-section-title">
              <h3>Basic Information</h3>
              <p>Provide basic information about your feedback form.</p>
            </div>

            <div className="form-group">
              <label>Form Title</label>
              <input
                type="text"
                placeholder="Example: Faculty Feedback Form"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Describe the purpose of this feedback form..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows="4"
              />
            </div>
          </section>

          {/* Questions */}
          <section className="dashboard-card questions-section">
            <div className="questions-header">
              <div>
                <h3>Survey Questions</h3>
                <p>Add questions that users will answer.</p>
              </div>

              <button
                type="button"
                className="add-question-btn"
                onClick={addQuestion}
              >
                + Add Question
              </button>
            </div>

            <div className="questions-list">
              {questions.map((question, index) => (
                <div className="question-card" key={question.id}>
                  <div className="question-header">
                    <strong>Question {index + 1}</strong>
                    <button
                      type="button"
                      className="remove-question"
                      onClick={() => removeQuestion(question.id)}
                    >
                      Remove
                    </button>
                  </div>

                  <div className="form-group">
                    <label>Question</label>
                    <input
                      type="text"
                      placeholder="Enter your question..."
                      value={question.text}
                      onChange={(e) =>
                        updateQuestion(question.id, "text", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="question-options">
                    <div className="form-group">
                      <label>Question Type</label>
                      <select
                        value={question.type}
                        onChange={(e) =>
                          updateQuestion(question.id, "type", e.target.value)
                        }
                      >
                        <option value="RATING">Rating (1-5)</option>
                        <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                        <option value="DROPDOWN">Dropdown</option>
                        <option value="TEXT">Descriptive Answer</option>
                      </select>
                    </div>

                    {(question.type === "MULTIPLE_CHOICE" || question.type === "DROPDOWN") && (
                      <div className="form-group" style={{ marginTop: "10px" }}>
                        <label>Options (comma separated)</label>
                        <input
                          type="text"
                          placeholder="e.g. Excellent, Good, Average, Poor"
                          value={question.options || ""}
                          onChange={(e) =>
                            updateQuestion(question.id, "options", e.target.value)
                          }
                        />
                      </div>
                    )}

                    <div className="required-option" style={{ marginTop: "10px" }}>
                      <label>
                        <input
                          type="checkbox"
                          checked={question.required}
                          onChange={(e) =>
                            updateQuestion(
                              question.id,
                              "required",
                              e.target.checked
                            )
                          }
                        />
                        Required Question
                      </label>
                    </div>
                  </div>

                  {/* Question Preview */}
                  <div className="question-preview">
                    <small>Preview</small>

                    {question.type === "RATING" && (
                      <div className="rating-preview">
                        <span>☆</span>
                        <span>☆</span>
                        <span>☆</span>
                        <span>☆</span>
                        <span>☆</span>
                      </div>
                    )}

                    {question.type === "MULTIPLE_CHOICE" && (
                      <div className="choice-preview">
                        {(question.options ? question.options.split(",") : ["Option 1", "Option 2"]).map((opt, i) => (
                          <label key={i}>
                            <input type="radio" disabled /> {opt.trim()}
                          </label>
                        ))}
                      </div>
                    )}

                    {question.type === "DROPDOWN" && (
                      <select disabled style={{ width: "100%", padding: "6px" }}>
                        <option>Select an option</option>
                      </select>
                    )}

                    {question.type === "TEXT" && (
                      <textarea placeholder="User's answer..." disabled />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bottom Actions */}
          <div className="form-actions">
            <Link to="/admin/feedback-forms" className="cancel-btn">
              Cancel
            </Link>
            <button
              type="submit"
              className="save-form-btn"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save Feedback Form"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default CreateFeedback;