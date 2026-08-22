import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../api/api";

function SubmitFeedback() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [questions, setQuestions] = useState([]);

  const [answers, setAnswers] = useState({});
  const [anonymous, setAnonymous] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // ============================
  // LOAD FORM + QUESTIONS
  // ============================

  useEffect(() => {
    loadForm();
  }, [id]);

  const loadForm = async () => {
    try {
      setLoading(true);
      setError("");

      // Get all forms
      const formsResponse = await API.get("/forms");

      const selectedForm = formsResponse.data.find(
        (item) => String(item.id) === String(id)
      );

      if (!selectedForm) {
        setError("Feedback form not found.");
        return;
      }

      setForm(selectedForm);

      // Get questions for this form
      const questionsResponse = await API.get(
        `/questions/form/${id}`
      );

      const loadedQuestions = questionsResponse.data || [];

      // Only active questions
      const activeQuestions = loadedQuestions.filter(
        (question) =>
          !question.status ||
          question.status.toUpperCase() === "ACTIVE"
      );

      // Sort by question order
      activeQuestions.sort(
        (a, b) =>
          (a.questionOrder || 0) -
          (b.questionOrder || 0)
      );

      setQuestions(activeQuestions);

    } catch (err) {
      console.error("Failed to load feedback form:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please login again.");
      } else if (err.response?.status === 403) {
        setError("You are not authorized to access this form.");
      } else {
        setError("Unable to load feedback form.");
      }
    } finally {
      setLoading(false);
    }
  };


  // ============================
  // HANDLE ANSWERS
  // ============================

  const handleAnswerChange = (questionId, value) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: value,
    }));
  };


  // ============================
  // SUBMIT FEEDBACK
  // ============================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!questions.length) {
      alert("No questions are available for this form.");
      return;
    }

    // Check required questions
    for (const question of questions) {
      const answer = answers[question.id];

      if (
        !answer ||
        String(answer).trim() === ""
      ) {
        alert(
          `Please answer question ${question.questionOrder || ""}.`
        );
        return;
      }
    }

    try {
      setSubmitting(true);

      // Get logged-in user
      const userId = localStorage.getItem("userId");

      // ============================
      // CREATE FEEDBACK RESPONSE
      // ============================

      const responsePayload = {
        formId: Number(id),
        userId: anonymous
          ? null
          : userId
          ? Number(userId)
          : null,
        anonymous: anonymous,
      };

      console.log(
        "Creating response:",
        responsePayload
      );

      const responseResult = await API.post(
        "/responses",
        responsePayload
      );

      const responseId = responseResult.data.id;

      // ============================
      // SAVE EACH ANSWER
      // ============================

      for (const question of questions) {
        const answerPayload = {
          responseId: responseId,
          questionId: question.id,
          answer: answers[question.id],
        };

        console.log(
          "Saving answer:",
          answerPayload
        );

        await API.post(
          "/responses/answer",
          answerPayload
        );
      }

      alert(
        "Feedback submitted successfully!"
      );

      navigate("/feedback-forms");

    } catch (err) {
      console.error(
        "Feedback submission error:",
        err
      );

      alert(
        err.response?.data?.message ||
        "Failed to submit feedback. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };


  // ============================
  // LOADING
  // ============================

  if (loading) {
    return (
      <div className="submit-page">

        <header className="submit-header">

          <Link
            to="/"
            className="user-logo"
          >
            Feedback<span>Hub</span>
          </Link>

          <span className="secure-text">
            🔒 Secure Feedback
          </span>

        </header>

        <main className="submit-main">

          <div className="loading-message">
            Loading feedback form...
          </div>

        </main>

      </div>
    );
  }


  // ============================
  // ERROR
  // ============================

  if (error) {
    return (
      <div className="submit-page">

        <header className="submit-header">

          <Link
            to="/"
            className="user-logo"
          >
            Feedback<span>Hub</span>
          </Link>

          <span className="secure-text">
            🔒 Secure Feedback
          </span>

        </header>

        <main className="submit-main">

          <div className="error-message">
            {error}
          </div>

          <Link
            to="/feedback-forms"
            className="cancel-btn"
          >
            ← Back to Feedback Forms
          </Link>

        </main>

      </div>
    );
  }


  // ============================
  // MAIN PAGE
  // ============================

  return (
    <div className="submit-page">

      {/* Header */}

      <header className="submit-header">

        <Link
          to="/"
          className="user-logo"
        >
          Feedback<span>Hub</span>
        </Link>

        <span className="secure-text">
          🔒 Secure Feedback
        </span>

      </header>


      {/* Main */}

      <main className="submit-main">

        <div className="submit-heading">

          <p className="section-label">
            FEEDBACK
          </p>

          <h1>
            {form?.title || "Feedback Form"}
          </h1>

          <p>
            {form?.description ||
              "Please share your honest feedback about your experience."}
          </p>

          <div className="form-meta">

            <span>
              📋 {questions.length} Questions
            </span>

            <span>
              ⏱ 3-5 minutes
            </span>

          </div>

        </div>


        {/* Questions */}

        <form
          className="feedback-question-form"
          onSubmit={handleSubmit}
        >

          {questions.map(
            (question, index) => {

              const questionType =
                question.questionType;

              const options = question.options
                ? question.options
                    .split(",")
                    .map((option) =>
                      option.trim()
                    )
                    .filter(Boolean)
                : [];

              return (
                <div
                  className="feedback-question"
                  key={question.id}
                >

                  <div className="question-number">
                    {String(
                      question.questionOrder ||
                        index + 1
                    ).padStart(2, "0")}
                  </div>


                  <div className="question-content">

                    <label>
                      {question.questionText}

                      <span>*</span>
                    </label>


                    {/* =========================
                        MULTIPLE CHOICE
                    ========================= */}

                    {questionType ===
                      "MULTIPLE_CHOICE" && (

                      <div className="radio-options">

                        {options.map(
                          (option) => (

                            <label
                              key={option}
                            >

                              <input
                                type="radio"
                                name={`question-${question.id}`}
                                value={option}
                                checked={
                                  answers[
                                    question.id
                                  ] === option
                                }
                                onChange={(e) =>
                                  handleAnswerChange(
                                    question.id,
                                    e.target.value
                                  )
                                }
                                required
                              />

                              {option}

                            </label>

                          )
                        )}

                      </div>
                    )}


                    {/* =========================
                        TEXT
                    ========================= */}

                    {questionType ===
                      "TEXT" && (

                      <textarea
                        rows="5"
                        placeholder="Write your answer..."
                        value={
                          answers[
                            question.id
                          ] || ""
                        }
                        onChange={(e) =>
                          handleAnswerChange(
                            question.id,
                            e.target.value
                          )
                        }
                        required
                      />

                    )}


                    {/* =========================
                        SHORT ANSWER
                    ========================= */}

                    {questionType ===
                      "SHORT_ANSWER" && (

                      <input
                        type="text"
                        placeholder="Enter your answer..."
                        value={
                          answers[
                            question.id
                          ] || ""
                        }
                        onChange={(e) =>
                          handleAnswerChange(
                            question.id,
                            e.target.value
                          )
                        }
                        required
                      />

                    )}


                    {/* =========================
                        DROPDOWN
                    ========================= */}

                    {questionType ===
                      "DROPDOWN" && (

                      <select
                        value={
                          answers[
                            question.id
                          ] || ""
                        }
                        onChange={(e) =>
                          handleAnswerChange(
                            question.id,
                            e.target.value
                          )
                        }
                        required
                      >

                        <option value="">
                          Select an option
                        </option>

                        {options.map(
                          (option) => (

                            <option
                              key={option}
                              value={option}
                            >
                              {option}
                            </option>

                          )
                        )}

                      </select>

                    )}

                  </div>

                </div>
              );
            }
          )}


          {/* Anonymous */}

          <div className="anonymous-box">

            <div>

              <strong>
                Submit anonymously
              </strong>

              <p>
                Your identity will not be
                associated with your feedback.
              </p>

            </div>


            <label className="switch">

              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) =>
                  setAnonymous(
                    e.target.checked
                  )
                }
              />

              <span></span>

            </label>

          </div>


          {/* Actions */}

          <div className="submit-actions">

            <Link
              to="/feedback-forms"
              className="cancel-btn"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="submit-feedback-btn"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Submit Feedback"}
            </button>

          </div>

        </form>

      </main>

    </div>
  );
}

export default SubmitFeedback;