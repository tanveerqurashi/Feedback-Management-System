import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import API from "../api/api";
import jsPDF from "jspdf";
import * as XLSX from "xlsx";

function Reports() {
  const [forms, setForms] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedForm, setSelectedForm] = useState("");
  const [reportPeriod, setReportPeriod] = useState("Last 30 Days");
  const [reportFormat, setReportFormat] = useState("PDF");

  const [viewingReport, setViewingReport] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  // =========================================================
  // LOAD REPORTS WHEN PAGE OPENS
  // =========================================================

  useEffect(() => {
    loadReports();
  }, []);

  // =========================================================
  // CONVERT ANSWER INTO RATING VALUE
  // =========================================================

  const getRatingValue = (answer) => {
    if (answer === null || answer === undefined) {
      return null;
    }

    const text = String(answer).trim().toLowerCase();

    // Numeric rating
    const numericValue = parseFloat(text);

    if (
      !isNaN(numericValue) &&
      numericValue >= 1 &&
      numericValue <= 5
    ) {
      return numericValue;
    }

    // Text-based ratings
    const ratingMap = {
      "very satisfied": 5,
      excellent: 5,

      satisfied: 4,
      good: 4,

      average: 3,
      neutral: 3,

      poor: 2,

      "very poor": 1,
    };

    return ratingMap[text] ?? null;
  };

  // =========================================================
  // CHECK REPORT PERIOD
  // =========================================================

  const isWithinPeriod = (date, period = reportPeriod) => {
    // If no date exists, keep the response
    if (!date) {
      return true;
    }

    const responseDate = new Date(date);

    if (isNaN(responseDate.getTime())) {
      return true;
    }

    const now = new Date();

    // This Year
    if (period === "This Year") {
      return (
        responseDate.getFullYear() === now.getFullYear()
      );
    }

    let days = 30;

    if (period === "Last 7 Days") {
      days = 7;
    }

    if (period === "Last 30 Days") {
      days = 30;
    }

    if (period === "Last 6 Months") {
      days = 180;
    }

    const startDate = new Date(now);

    startDate.setDate(
      now.getDate() - days
    );

    return (
      responseDate >= startDate &&
      responseDate <= now
    );
  };

  // =========================================================
  // CALCULATE REPORT DATA
  // =========================================================

  const calculateReportData = async (
    form,
    period = reportPeriod
  ) => {
    let responses = [];

    try {
      const response = await API.get(
        `/responses/form/${form.id}`
      );

      responses = (
        response.data || []
      ).filter((item) =>
        isWithinPeriod(
          item.submittedAt,
          period
        )
      );
    } catch (error) {
      console.error(
        `Could not load responses for form ${form.id}`,
        error
      );

      return {
        responseCount: 0,
        averageRating: null,
        satisfactionRate: 0,
        ratingDistribution: {
          1: 0,
          2: 0,
          3: 0,
          4: 0,
          5: 0,
        },
      };
    }

    let totalRating = 0;
    let ratingCount = 0;

    const ratingDistribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    // Get answers for every response
    for (const response of responses) {
      try {
        const answersResponse =
          await API.get(
            `/responses/${response.id}/answers`
          );

        const answers =
          answersResponse.data || [];

        for (const answer of answers) {
          const value = getRatingValue(
            answer.answer ??
              answer.answerText
          );

          if (value !== null) {
            totalRating += value;
            ratingCount++;

            const roundedValue =
              Math.round(value);

            if (
              roundedValue >= 1 &&
              roundedValue <= 5
            ) {
              ratingDistribution[
                roundedValue
              ]++;
            }
          }
        }
      } catch (error) {
        console.error(
          `Could not load answers for response ${response.id}`,
          error
        );
      }
    }

    const averageRating =
      ratingCount > 0
        ? (
            totalRating / ratingCount
          ).toFixed(1)
        : null;

    const satisfiedCount =
      ratingDistribution[4] +
      ratingDistribution[5];

    const satisfactionRate =
      ratingCount > 0
        ? Math.round(
            (satisfiedCount /
              ratingCount) *
              100
          )
        : 0;

    return {
      responseCount:
        responses.length,

      averageRating,

      satisfactionRate,

      ratingDistribution,
    };
  };

  // =========================================================
  // LOAD ALL FORMS AND INITIAL REPORTS
  // =========================================================

  const loadReports = async () => {
    try {
      setLoading(true);

      const response =
        await API.get("/forms");

      const formsData =
        response.data || [];

      setForms(formsData);

      const reportData =
        await Promise.all(
          formsData.map(
            async (form) => {
              const data =
                await calculateReportData(
                  form,
                  "Last 30 Days"
                );

              return {
                id: `form-${form.id}`,

                formId: form.id,

                title: `${form.title} Report`,

                form: form.title,

                responses:
                  data.responseCount,

                rating:
                  data.averageRating
                    ? `${data.averageRating} / 5`
                    : "N/A",

                satisfactionRate:
                  data.satisfactionRate,

                ratingDistribution:
                  data.ratingDistribution,

                date:
                  new Date().toLocaleDateString(
                    "en-GB",
                    {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }
                  ),

                status:
                  form.status ||
                  "ACTIVE",

                format: "PDF",

                period:
                  "Last 30 Days",
              };
            }
          )
        );

      setReports(reportData);
    } catch (error) {
      console.error(
        "Failed to load reports:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================================================
  // GENERATE NEW REPORT
  // =========================================================

  const handleGenerateReport = async (e) => {
    e.preventDefault();

    if (!selectedForm) {
      alert(
        "Please select a feedback form."
      );
      return;
    }

    try {
      setGenerating(true);

      const formObj = forms.find(
        (form) =>
          String(form.id) ===
          String(selectedForm)
      );

      if (!formObj) {
        alert(
          "Selected feedback form was not found."
        );
        return;
      }

      console.log(
        "Generating report for:",
        formObj
      );

      // Calculate report using selected period
      const data =
        await calculateReportData(
          formObj,
          reportPeriod
        );

      const newReport = {
        id: Date.now(),

        formId: formObj.id,

        title: `${formObj.title} Report`,

        form: formObj.title,

        responses:
          data.responseCount,

        rating:
          data.averageRating
            ? `${data.averageRating} / 5`
            : "N/A",

        satisfactionRate:
          data.satisfactionRate,

        ratingDistribution:
          data.ratingDistribution,

        date:
          new Date().toLocaleDateString(
            "en-GB",
            {
              day: "numeric",
              month: "short",
              year: "numeric",
            }
          ),

        status: "Generated",

        format: reportFormat,

        period: reportPeriod,
      };

      // Add newest report to top
      setReports(
        (previousReports) => [
          newReport,
          ...previousReports,
        ]
      );

      alert(
        `Report generated successfully!\n\n` +
          `Form: ${formObj.title}\n` +
          `Responses: ${data.responseCount}\n` +
          `Average Rating: ${
            data.averageRating
              ? `${data.averageRating} / 5`
              : "N/A"
          }\n` +
          `Satisfaction: ${data.satisfactionRate}%\n` +
          `Format: ${reportFormat}\n` +
          `Period: ${reportPeriod}`
      );

      console.log(
        "Generated Report:",
        newReport
      );
    } catch (error) {
      console.error(
        "Generate Report Error:",
        error
      );

      if (error.response) {
        alert(
          `Failed to generate report.\n\n` +
            `Server Status: ${error.response.status}`
        );
      } else {
        alert(
          "Failed to generate report.\n\n" +
            "Please check whether the backend is running."
        );
      }
    } finally {
      setGenerating(false);
    }
  };

  // =========================================================
  // VIEW REPORT
  // =========================================================

  const handleViewReport = async (
    report
  ) => {
    setViewLoading(true);

    try {
      const form = forms.find(
        (item) =>
          String(item.id) ===
          String(report.formId)
      );

      let responseData = [];

      if (form) {
        const response =
          await API.get(
            `/responses/form/${form.id}`
          );

        const period =
          report.period ||
          "Last 30 Days";

        responseData = (
          response.data || []
        ).filter((item) =>
          isWithinPeriod(
            item.submittedAt,
            period
          )
        );

        responseData =
          await Promise.all(
            responseData.map(
              async (item) => {
                try {
                  const answerResponse =
                    await API.get(
                      `/responses/${item.id}/answers`
                    );

                  return {
                    ...item,
                    answers:
                      answerResponse.data ||
                      [],
                  };
                } catch (error) {
                  return {
                    ...item,
                    answers: [],
                  };
                }
              }
            )
          );
      }

      setViewingReport({
        ...report,
        responseData,
      });
    } catch (error) {
      console.error(
        "Could not load report details:",
        error
      );

      setViewingReport({
        ...report,
        responseData: [],
      });
    } finally {
      setViewLoading(false);
    }
  };

  // =========================================================
  // DOWNLOAD REPORT
  // =========================================================

  const handleDownloadReport = async (
    report
  ) => {
    try {
      setDownloadingId(report.id);

      console.log(
        "Downloading report:",
        report
      );

      const formObj = forms.find(
        (form) =>
          String(form.id) ===
          String(
            report.formId ||
              report.id
          )
      );

      const formId =
        report.formId ||
        formObj?.id;

      if (!formId) {
        alert(
          "Could not determine the feedback form."
        );
        return;
      }

      // Get responses
      const responseRes =
        await API.get(
          `/responses/form/${formId}`
        );

      const period =
        report.period ||
        "Last 30 Days";

      const responses = (
        responseRes.data || []
      ).filter((item) =>
        isWithinPeriod(
          item.submittedAt,
          period
        )
      );

      // Prepare report rows
      const reportRows = [];

      for (const response of responses) {
        try {
          const answersRes =
            await API.get(
              `/responses/${response.id}/answers`
            );

          const answers =
            answersRes.data || [];

          if (answers.length === 0) {
            reportRows.push({
              "Response ID":
                response.id,

              User:
                response.userName ||
                response.name ||
                "Anonymous",

              Email:
                response.userEmail ||
                response.email ||
                "-",

              "Question ID": "-",

              Answer: "-",

              "Submitted Date":
                response.submittedAt
                  ? new Date(
                      response.submittedAt
                    ).toLocaleDateString(
                      "en-IN"
                    )
                  : "-",
            });
          } else {
            answers.forEach(
              (answer) => {
                reportRows.push({
                  "Response ID":
                    response.id,

                  User:
                    response.userName ||
                    response.name ||
                    "Anonymous",

                  Email:
                    response.userEmail ||
                    response.email ||
                    "-",

                  "Question ID":
                    answer.questionId ||
                    "-",

                  Answer:
                    answer.answer ??
                    answer.answerText ??
                    "-",

                  "Submitted Date":
                    response.submittedAt
                      ? new Date(
                          response.submittedAt
                        ).toLocaleDateString(
                          "en-IN"
                        )
                      : "-",
                });
              }
            );
          }
        } catch (error) {
          console.error(
            `Could not load answers for response ${response.id}`,
            error
          );
        }
      }

      // If no data
      if (reportRows.length === 0) {
        reportRows.push({
          "Response ID": "-",

          User: "-",

          Email: "-",

          "Question ID": "-",

          Answer:
            "No response data available",

          "Submitted Date": "-",
        });
      }

      // =====================================================
      // CSV
      // =====================================================

      if (report.format === "CSV") {
        const headers =
          Object.keys(
            reportRows[0]
          );

        const csvRows = [
          headers.join(","),
          ...reportRows.map(
            (row) =>
              headers
                .map((header) => {
                  const value =
                    String(
                      row[header] ??
                        ""
                    );

                  return `"${value.replace(
                    /"/g,
                    '""'
                  )}"`;
                })
                .join(",")
          ),
        ];

        const csvContent =
          csvRows.join("\n");

        const blob = new Blob(
          [csvContent],
          {
            type: "text/csv;charset=utf-8;",
          }
        );

        const url =
          URL.createObjectURL(blob);

        const link =
          document.createElement(
            "a"
          );

        link.href = url;

        link.download =
          `${report.form}-Report.csv`;

        document.body.appendChild(
          link
        );

        link.click();

        document.body.removeChild(
          link
        );

        URL.revokeObjectURL(
          url
        );

        return;
      }

      // =====================================================
      // EXCEL
      // =====================================================

      if (report.format === "Excel") {
        const worksheet =
          XLSX.utils.json_to_sheet(
            reportRows
          );

        const workbook =
          XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          "Feedback Report"
        );

        XLSX.writeFile(
          workbook,
          `${report.form}-Report.xlsx`
        );

        return;
      }

      // =====================================================
      // PDF
      // =====================================================

      if (report.format === "PDF") {
        const doc =
          new jsPDF();

        // Title
        doc.setFontSize(18);

        doc.text(
          "FeedbackHub Report",
          20,
          20
        );

        doc.setFontSize(11);

        doc.text(
          `Form: ${report.form}`,
          20,
          32
        );

        doc.text(
          `Period: ${
            report.period ||
            "Last 30 Days"
          }`,
          20,
          39
        );

        doc.text(
          `Responses: ${report.responses}`,
          20,
          46
        );

        doc.text(
          `Average Rating: ${report.rating}`,
          20,
          53
        );

        doc.text(
          `Satisfaction: ${
            report.satisfactionRate ||
            0
          }%`,
          20,
          60
        );

        doc.text(
          `Generated: ${report.date}`,
          20,
          67
        );

        let y = 82;

        doc.setFontSize(10);

        reportRows.forEach(
          (row, index) => {
            if (y > 260) {
              doc.addPage();
              y = 20;
            }

            doc.setFontSize(11);

            doc.text(
              `Response ${
                row["Response ID"]
              }`,
              20,
              y
            );

            y += 7;

            doc.setFontSize(9);

            const userText =
              `User: ${
                row["User"]
              }`;

            const userLines =
              doc.splitTextToSize(
                userText,
                165
              );

            doc.text(
              userLines,
              25,
              y
            );

            y +=
              userLines.length * 5 +
              5;

            const emailText =
              `Email: ${
                row["Email"]
              }`;

            const emailLines =
              doc.splitTextToSize(
                emailText,
                165
              );

            doc.text(
              emailLines,
              25,
              y
            );

            y +=
              emailLines.length * 5 +
              5;

            doc.text(
              `Question: ${
                row[
                  "Question ID"
                ] || "-"
              }`,
              25,
              y
            );

            y += 6;

            const answer =
              String(
                row["Answer"] ||
                  "-"
              );

            const answerLines =
              doc.splitTextToSize(
                `Answer: ${answer}`,
                160
              );

            doc.text(
              answerLines,
              25,
              y
            );

            y +=
              answerLines.length * 5 +
              8;

            if (
              index <
              reportRows.length - 1
            ) {
              doc.line(
                20,
                y,
                190,
                y
              );

              y += 8;
            }
          }
        );

        doc.save(
          `${report.form}-Report.pdf`
        );
      }
    } catch (error) {
      console.error(
        "Download Report Error:",
        error
      );

      alert(
        "Failed to download the report. Check the browser console for details."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  // =========================================================
  // UI
  // =========================================================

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
            className="nav-item"
          >
            <span>◈</span>
            Analytics
          </Link>

          <Link
            to="/admin/reports"
            className="nav-item active"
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
              <small>
                Administrator
              </small>
            </div>

          </div>

          <button
            className="logout-btn"
            onClick={() => {
              localStorage.clear();
              window.location.href =
                "/login";
            }}
          >
            ↪ Logout
          </button>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="dashboard-main">

        <header className="dashboard-header">

          <div>

            <h1>Reports</h1>

            <p>
              Generate and manage feedback
              reports.
            </p>

          </div>

        </header>

        {/* GENERATE REPORT */}

        <section className="dashboard-card report-generator">

          <div className="card-title">

            <div>

              <h3>
                Generate New Report
              </h3>

              <p>
                Select a feedback form and
                generate an analytical report.
              </p>

            </div>

          </div>

          <form
            onSubmit={
              handleGenerateReport
            }
            className="report-options"
          >

            <div className="report-field">

              <label>
                Feedback Form
              </label>

              <select
                value={selectedForm}
                onChange={(e) =>
                  setSelectedForm(
                    e.target.value
                  )
                }
                required
              >

                <option value="">
                  Select Feedback Form
                </option>

                {forms.map(
                  (form) => (
                    <option
                      key={form.id}
                      value={form.id}
                    >
                      {form.title}
                    </option>
                  )
                )}

              </select>

            </div>

            <div className="report-field">

              <label>
                Report Period
              </label>

              <select
                value={reportPeriod}
                onChange={(e) =>
                  setReportPeriod(
                    e.target.value
                  )
                }
              >

                <option>
                  Last 30 Days
                </option>

                <option>
                  Last 7 Days
                </option>

                <option>
                  Last 6 Months
                </option>

                <option>
                  This Year
                </option>

              </select>

            </div>

            <div className="report-field">

              <label>
                Report Format
              </label>

              <select
                value={reportFormat}
                onChange={(e) =>
                  setReportFormat(
                    e.target.value
                  )
                }
              >

                <option>
                  PDF
                </option>

                <option>
                  Excel
                </option>

                <option>
                  CSV
                </option>

              </select>

            </div>

            <button
              type="submit"
              className="generate-report-btn"
              disabled={generating}
            >
              {generating
                ? "Generating..."
                : "Generate Report"}
            </button>

          </form>

        </section>

        {/* SUMMARY */}

        <section className="report-summary-grid">

          <div className="report-summary-card">

            <div className="report-summary-icon">
              📄
            </div>

            <div>

              <p>Total Reports</p>

              <h2>
                {reports.length}
              </h2>

            </div>

          </div>

          <div className="report-summary-card">

            <div className="report-summary-icon">
              📊
            </div>

            <div>

              <p>Forms Tracked</p>

              <h2>
                {forms.length}
              </h2>

            </div>

          </div>

          <div className="report-summary-card">

            <div className="report-summary-icon">
              👥
            </div>

            <div>

              <p>Total Responses</p>

              <h2>
                {reports.reduce(
                  (total, report) =>
                    total +
                    Number(
                      report.responses ||
                        0
                    ),
                  0
                )}
              </h2>

            </div>

          </div>

        </section>

        {/* GENERATED REPORTS */}

        <section className="dashboard-card">

          <div className="card-title">

            <div>

              <h3>
                Generated Reports
              </h3>

              <p>
                Reports based on actual
                feedback data.
              </p>

            </div>

          </div>

          <div className="reports-table">

            <div className="reports-table-header">

              <span>Report</span>

              <span>Responses</span>

              <span>Rating</span>

              <span>Date</span>

              <span>Action</span>

            </div>

            {loading ? (

              <p
                style={{
                  padding: "20px",
                }}
              >
                Loading reports...
              </p>

            ) : reports.length ===
              0 ? (

              <p
                style={{
                  padding: "20px",
                }}
              >
                No reports found.
              </p>

            ) : (

              reports.map(
                (report) => (

                  <div
                    className="reports-table-row"
                    key={report.id}
                  >

                    <div className="report-name">

                      <div className="report-file-icon">
                        📄
                      </div>

                      <div>

                        <strong>
                          {report.title}
                        </strong>

                        <small>
                          {report.form}
                        </small>

                      </div>

                    </div>

                    <span>
                      {report.responses}
                    </span>

                    <span className="report-rating">
                      ★ {report.rating}
                    </span>

                    <span>
                      {report.date}
                    </span>

                    <div className="report-actions">

                      <button
                        type="button"
                        onClick={() =>
                          handleViewReport(
                            report
                          )
                        }
                      >
                        View
                      </button>

                      <button
                        type="button"
                        disabled={
                          downloadingId ===
                          report.id
                        }
                        onClick={() =>
                          handleDownloadReport(
                            report
                          )
                        }
                      >
                        {downloadingId ===
                        report.id
                          ? "Downloading..."
                          : "Download"}
                      </button>

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </section>

      </main>

      {/* =====================================================
          VIEW REPORT MODAL
          ===================================================== */}

      {viewingReport && (

        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor:
              "rgba(0, 0, 0, 0.5)",
            display: "flex",
            justifyContent:
              "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >

          <div
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "12px",
              width: "700px",
              maxWidth: "95%",
              maxHeight: "85vh",
              overflowY: "auto",
              boxShadow:
                "0 10px 30px rgba(0,0,0,0.2)",
            }}
          >

            <h2
              style={{
                marginBottom: "15px",
                color: "#1f2937",
              }}
            >
              {viewingReport.title}
            </h2>

            <p>
              <strong>
                Form:
              </strong>{" "}
              {viewingReport.form}
            </p>

            <p>
              <strong>
                Period:
              </strong>{" "}
              {viewingReport.period ||
                "Last 30 Days"}
            </p>

            <p>
              <strong>
                Responses:
              </strong>{" "}
              {viewingReport.responses}
            </p>

            <p>
              <strong>
                Average Rating:
              </strong>{" "}
              ★ {viewingReport.rating}
            </p>

            <p>
              <strong>
                Satisfaction:
              </strong>{" "}
              {viewingReport.satisfactionRate ||
                0}
              %
            </p>

            <p>
              <strong>
                Generated:
              </strong>{" "}
              {viewingReport.date}
            </p>

            <hr
              style={{
                margin:
                  "20px 0",
                border: 0,
                borderTop:
                  "1px solid #ddd",
              }}
            />

            <h3>
              Rating Distribution
            </h3>

            {[5, 4, 3, 2, 1].map(
              (rating) => (

                <div
                  key={rating}
                  style={{
                    display:
                      "flex",
                    justifyContent:
                      "space-between",
                    padding:
                      "7px 0",
                  }}
                >

                  <span>
                    {rating} ★
                  </span>

                  <strong>
                    {
                      viewingReport
                        .ratingDistribution?.[
                        rating
                      ] || 0
                    }
                  </strong>

                </div>

              )
            )}

            <hr
              style={{
                margin:
                  "20px 0",
                border: 0,
                borderTop:
                  "1px solid #ddd",
              }}
            />

            <h3>
              Submitted Responses
            </h3>

            {viewLoading ? (

              <p>
                Loading response
                details...
              </p>

            ) : viewingReport
                .responseData
                ?.length === 0 ? (

              <p>
                No responses found
                for this period.
              </p>

            ) : (

              viewingReport.responseData?.map(
                (response) => (

                  <div
                    key={response.id}
                    style={{
                      border:
                        "1px solid #e5e7eb",
                      borderRadius:
                        "8px",
                      padding:
                        "15px",
                      marginTop:
                        "12px",
                    }}
                  >

                    <strong>
                      Response #
                      {response.id}
                    </strong>

                    <p
                      style={{
                        fontSize:
                          "13px",
                        color:
                          "#6b7280",
                      }}
                    >
                      Submitted:{" "}
                      {response.submittedAt
                        ? new Date(
                            response.submittedAt
                          ).toLocaleString(
                            "en-IN"
                          )
                        : "-"}
                    </p>

                    {response.answers
                      ?.length > 0 ? (

                      response.answers.map(
                        (answer) => (

                          <div
                            key={answer.id}
                            style={{
                              padding:
                                "6px 0",
                            }}
                          >

                            <strong>
                              Question #
                              {
                                answer.questionId
                              }:
                            </strong>{" "}

                            {answer.answer ??
                              answer.answerText ??
                              "No answer"}

                          </div>

                        )
                      )

                    ) : (

                      <p>
                        No answers
                        available.
                      </p>

                    )}

                  </div>

                )
              )

            )}

            <button
              onClick={() =>
                setViewingReport(null)
              }
              style={{
                marginTop: "20px",
                width: "100%",
                padding: "11px",
                background:
                  "#2563eb",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor:
                  "pointer",
                fontWeight:
                  "bold",
              }}
            >
              Close Preview
            </button>

          </div>

        </div>

      )}

    </div>
  );
}

export default Reports;