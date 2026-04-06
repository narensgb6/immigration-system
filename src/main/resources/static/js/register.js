document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const msgBox = document.getElementById("msgBox");
  msgBox.classList.remove("d-none", "alert-danger", "alert-success");
  msgBox.classList.add("alert-primary");
  msgBox.textContent = "⏳ Establishing secure registration...";

  const payload = {
    name: document.getElementById("username").value.trim(),
    email: document.getElementById("email").value.trim(),
    password: document.getElementById("password").value,
    role: document.getElementById("role").value
  };

  try {
    const res = await fetch("http://localhost:9091/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (!data.success) {
      msgBox.classList.replace("alert-primary", "alert-danger");
      msgBox.textContent = `❌ Registration Failed: ${data.message}`;
      return;
    }

    msgBox.classList.replace("alert-primary", "alert-success");
    msgBox.textContent = `✅ Account Created Successfully! Please sign in.`;
    document.getElementById("registerForm").reset();

    setTimeout(() => {
        window.location.href = "login.html";
    }, 2000);

  } catch (err) {
    msgBox.classList.replace("alert-primary", "alert-danger");
    msgBox.textContent = "❌ Network/Infrastructure Sync Error (System Offline)";
  }
});
