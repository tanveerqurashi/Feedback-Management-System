const API_URL = "http://localhost:8080/FeedbackManagement";

export const loginUser = async (data) => {
  const response = await fetch(`${API_URL}/LoginServlet`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  return response.json();
};