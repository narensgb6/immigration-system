const API_BASE = "http://localhost:9091"; // changed from 8080/81/90 due to port conflict

console.log("login.js loaded ✅"); // if you don't see this, JS not loading

const form = document.getElementById("loginForm");
const msgBox = document.getElementById("msgBox");

form.addEventListener("submit", async (e) => {
  e.preventDefault(); // ✅ stop page reload

  msgBox.classList.remove("d-none", "alert-danger", "alert-success");
  msgBox.classList.add("alert-primary");
  msgBox.textContent = "⏳ Establishing secure connection...";

  const payload = {
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value
  };

  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!data.success) {
      msgBox.classList.replace("alert-primary", "alert-danger");
      msgBox.textContent = `❌ Authentication Refused: ${data.message}`;
      return;
    }

    const user = data.user;
    sessionStorage.setItem("sessionActive", "true");
    localStorage.setItem("loggedInUser", JSON.stringify(user)); 

    msgBox.classList.replace("alert-primary", "alert-success");
    msgBox.textContent = `✅ Clearance Granted. Welcome ${user.name || user.role}. Redirecting...`;

    setTimeout(() => {
      window.location.href = (user.role === "ADMIN") ? "dashboard.html" : "client-dashboard.html";
    }, 700);

  } catch (err) {
    msgBox.classList.replace("alert-primary", "alert-danger");
    msgBox.textContent = "❌ Infrastructure Sync Error (System Offline)";
  }
});
