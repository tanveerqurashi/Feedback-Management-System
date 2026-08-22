import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import API from "../api/api";

function Analytics() {
  const [forms, setForms] = useState([]);
  const [totalResponses, setTotalResponses] = useState(0);
  const [ratingStats, setRatingStats] = useState({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  });
  const [averageRating, setAverageRating] = useState("N/A");
  const [satisfactionRate, setSatisfactionRate] = useState(0);
  const [formResponseCounts, setFormResponseCounts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  // Convert different rating answers into a number from 1-5
  const getRatingValue = (answer) => {
    if (answer === null || answer === undefined) {
      return null;
    }

    const value = String(answer).trim().toLowerCase();

    // Numeric ratings
    const numericValue = Number(value);

    if (
      !isNaN(numericValue) &&
      Number.isInteger(numericValue) &&
      numericValue >= 1 &&
      numericValue <= 5
    ) {
      return numericValue;
    }

    // Text-based ratings
    const ratingMap = {
      "very poor": 1,
      poor: 2,
      bad: 2,

      average: 3,
      neutral: 3,
      okay: 3,
      ok: 3,

      good: 4,
      satisfied: 4,
      "very good": 4,

      excellent: 5,
      "very satisfied": 5,
      "very excellent": 5,
    };

    return ratingMap[value] || null;
  };

  const loadAnalytics = async () => {
    try {
      setLoading(true);

      // ---------------------------------------
      // 1. GET ALL FEEDBACK FORMS
      // ---------------------------------------

      const formsRes = await API.get("/forms");

      const formsData = formsRes.data || [];

      setForms(formsData);

      // ---------------------------------------
      // 2. GET RESPONSES FOR EACH FORM
      // ---------------------------------------

      let allResponses = [];
      const responseCounts = {};

      for (const form of formsData) {
        try {
          const responseRes = await API.get(
            `/responses/form/${form.id}`
          );

          const formResponses = responseRes.data || [];

          responseCounts[form.id] = formResponses.length;

          allResponses = [
            ...allResponses,
            ...formResponses,
          ];
        } catch (error) {
          console.error(
            `Could not fetch responses for form ${form.id}`,
            error
          );

          responseCounts[form.id] = 0;
        }
      }

      setTotalResponses(allResponses.length);
      setFormResponseCounts(responseCounts);

      // ---------------------------------------
      // 3. GET ALL ANSWERS
      // ---------------------------------------

      const ratingCounts = {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      };

      let ratingSum = 0;
      let ratingCount = 0;

      for (const response of allResponses) {
        try {
          const answersRes = await API.get(
            `/responses/${response.id}/answers`
          );

          const answers = answersRes.data || [];

          answers.forEach((answer) => {
            const rawAnswer =
              answer.answer ??
              answer.answerText ??
              answer.answer_text;

            const rating = getRatingValue(rawAnswer);

            if (rating !== null) {
              ratingCounts[rating]++;
              ratingSum += rating;
              ratingCount++;
            }
          });
        } catch (error) {
          console.error(
            `Could not fetch answers for response ${response.id}`,
            error
          );
        }
      }

      // ---------------------------------------
      // 4. CALCULATE AVERAGE RATING
      // ---------------------------------------

      if (ratingCount > 0) {
        const average = ratingSum / ratingCount;

        setAverageRating(
          `${average.toFixed(1)} / 5`
        );
      } else {
        setAverageRating("N/A");
      }

      // ---------------------------------------
      // 5. CALCULATE SATISFACTION RATE
      // ---------------------------------------
      //
      // Ratings 4 and 5 are considered satisfied.
      //

      if (ratingCount > 0) {
        const satisfied =
          ratingCounts[4] + ratingCounts[5];

        const satisfaction =
          (satisfied / ratingCount) * 100;

        setSatisfactionRate(
          Math.round(satisfaction)
        );
      } else {
        setSatisfactionRate(0);
      }

      // ---------------------------------------
      // 6. SAVE RATING DISTRIBUTION
      // ---------------------------------------

      setRatingStats(ratingCounts);

    } catch (error) {
      console.error(
        "Failed to load analytics:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------------------
  // RATING PERCENTAGE
  // ---------------------------------------

  const getRatingPercentage = (rating) => {
    const totalRatings =
      Object.values(ratingStats).reduce(
        (sum, value) => sum + value,
        0
      );

    if (totalRatings === 0) {
      return 0;
    }

    return Math.round(
      (ratingStats[rating] / totalRatings) * 100
    );
  };

  // ---------------------------------------
  // LOGOUT
  // ---------------------------------------

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  // ---------------------------------------
  // LOADING
  // ---------------------------------------

  if (loading) {
    return (
      <div className="dashboard-layout">
        <main className="dashboard-main">
          <h1>Loading Analytics...</h1>
        </main>
      </div>
    );
  }

  // ---------------------------------------
  // RENDER
  // ---------------------------------------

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
            className="nav-item"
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
            className="nav-item active"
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
            className="logout-btn"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>

        </div>

      </aside>


      {/* MAIN CONTENT */}

      <main className="dashboard-main">

        {/* HEADER */}

        <header className="dashboard-header">

          <div>
            <h1>Analytics</h1>

            <p>
              Analyze feedback responses and
              user satisfaction.
            </p>
          </div>

        </header>


        {/* STATISTICS */}

        <section className="analytics-stats">

          {/* TOTAL RESPONSES */}

          <div className="analytics-stat-card">

            <div className="analytics-icon">
              👥
            </div>

            <div>

              <p>Total Responses</p>

              <h2>
                {totalResponses}
              </h2>

              <span>
                System-wide responses
              </span>

            </div>

          </div>


          {/* AVERAGE RATING */}

          <div className="analytics-stat-card">

            <div className="analytics-icon">
              ★
            </div>

            <div>

              <p>Average Rating</p>

              <h2>
                {averageRating}
              </h2>

              <span>
                Based on submitted ratings
              </span>

            </div>

          </div>


          {/* SATISFACTION */}

          <div className="analytics-stat-card">

            <div className="analytics-icon">
              😊
            </div>

            <div>

              <p>Satisfaction Rate</p>

              <h2>
                {satisfactionRate}%
              </h2>

              <span>
                Ratings of 4 or 5
              </span>

            </div>

          </div>


          {/* TOTAL FORMS */}

          <div className="analytics-stat-card">

            <div className="analytics-icon">
              📈
            </div>

            <div>

              <p>Total Forms</p>

              <h2>
                {forms.length}
              </h2>

              <span>
                Active and closed surveys
              </span>

            </div>

          </div>

        </section>


        {/* RATING DISTRIBUTION + SATISFACTION */}

        <section className="analytics-grid">

          {/* RATING DISTRIBUTION */}

          <div className="dashboard-card">

            <div className="card-title">

              <div>

                <h3>
                  Rating Distribution
                </h3>

                <p>
                  Based on submitted ratings
                </p>

              </div>

            </div>


            <div className="analytics-rating">

              {[5, 4, 3, 2, 1].map(
                (rating) => {

                  const percentage =
                    getRatingPercentage(
                      rating
                    );

                  return (
                    <div
                      className="analytics-rating-row"
                      key={rating}
                    >

                      <span>
                        {rating} ★
                      </span>

                      <div className="analytics-progress">

                        <div
                          style={{
                            width:
                              `${percentage}%`,
                          }}
                        />

                      </div>

                      <strong>
                        {percentage}%
                      </strong>

                    </div>
                  );
                }
              )}

            </div>

          </div>


          {/* SATISFACTION SCORE */}

          <div className="dashboard-card satisfaction-summary">

            <div className="card-title">

              <div>

                <h3>
                  Satisfaction Score
                </h3>

                <p>
                  Based on ratings of 4 and 5
                </p>

              </div>

            </div>


            <div className="large-score">

              <div className="large-score-circle">

                <strong>
                  {satisfactionRate}%
                </strong>

                <span>
                  Satisfied
                </span>

              </div>

            </div>

          </div>

        </section>


        {/* FORM PERFORMANCE */}

        <section className="dashboard-card form-performance">

          <div className="card-title">

            <div>

              <h3>
                Form Performance
              </h3>

              <p>
                Overview of created feedback forms
              </p>

            </div>

          </div>


          <div className="performance-table">

            {/* HEADER */}

            <div className="performance-header">

              <span>
                Feedback Form
              </span>

              <span>
                Status
              </span>

              <span>
                Responses
              </span>

              <span>
                Description
              </span>

            </div>


            {/* FORMS */}

            {forms.length === 0 ? (

              <div className="performance-row">

                <span>
                  No feedback forms found.
                </span>

              </div>

            ) : (

              forms.map((form) => (

                <div
                  className="performance-row"
                  key={form.id}
                >

                  <strong>
                    {form.title}
                  </strong>

                  <span>
                    {form.status || "ACTIVE"}
                  </span>

                  <span>
                    {formResponseCounts[
                      form.id
                    ] || 0}
                  </span>

                  <span>
                    {form.description ||
                      "No description provided"}
                  </span>

                </div>

              ))

            )}

          </div>

        </section>

      </main>

    </div>
  );
}

export default Analytics;