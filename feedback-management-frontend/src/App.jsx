import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";

import AdminDashboard from "./pages/AdminDashboard";
import CreateFeedback from "./pages/CreateFeedback";
import FeedbackForms from "./pages/FeedbackForms";
import Analytics from "./pages/Analytics";
import Reports from "./pages/Reports";


import UserFeedbackForms from "./pages/UserFeedbackForms";
import SubmitFeedback from "./pages/SubmitFeedback";

import ProtectedRoute from "./Components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />


        {/* ================= USER ROUTES ================= */}

        <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>

          <Route
            path="/feedback-forms"
            element={<UserFeedbackForms />}
          />

          <Route
            path="/feedback/:id"
            element={<SubmitFeedback />}
          />

        </Route>


        {/* ================= ADMIN ROUTES ================= */}

        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>

          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="/admin/create-feedback"
            element={<CreateFeedback />}
          />

          <Route
            path="/admin/feedback-forms"
            element={<FeedbackForms />}
          />

          <Route
            path="/admin/analytics"
            element={<Analytics />}
          />

          <Route
            path="/admin/reports"
            element={<Reports />}
          />

        </Route>


        {/* ================= FALLBACK ================= */}

        <Route
          path="*"
          element={<NavigateToHome />}
        />

      </Routes>
    </BrowserRouter>
  );
}

function NavigateToHome() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("userRole");

  if (!token) {
    window.location.href = "/login";
    return null;
  }

  if (role === "ADMIN") {
    window.location.href = "/admin/dashboard";
  } else {
    window.location.href = "/feedback-forms";
  }

  return null;
}

export default App;