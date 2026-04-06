const CHAT_API = "http://localhost:9091/api/ai/chat";

function toggleChat() {
    const box = document.getElementById('chatBox');
    box.classList.toggle('d-none');
}

async function sendMessage() {
    const input = document.getElementById('chatInput');
    const display = document.getElementById('chatMessages');
    const msg = input.value.trim();
    
    if (!msg) return;

    // User Message
    display.innerHTML += `
        <div class="mb-3 text-end">
            <div class="d-inline-block bg-primary text-white p-3 rounded-4 shadow-sm small" style="max-width: 80%; border-bottom-right-radius: 4px;">
                ${msg}
            </div>
        </div>
    `;
    input.value = "";
    display.scrollTop = display.scrollHeight;

    // Loading indicator
    const loaderId = "loader-" + Date.now();
    display.innerHTML += `
        <div class="mb-3" id="${loaderId}">
            <div class="d-inline-block bg-light p-3 rounded-4 shadow-sm small" style="border-bottom-left-radius: 4px;">
                <div class="spinner-grow spinner-grow-sm text-primary" role="status"></div>
                Thinking...
            </div>
        </div>
    `;
    display.scrollTop = display.scrollHeight;

    try {
        const res = await fetch(CHAT_API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: msg })
        });
        const data = await res.json();
        
        document.getElementById(loaderId).remove();
        
        display.innerHTML += `
            <div class="mb-3">
                <div class="d-inline-block bg-white border p-3 rounded-4 shadow-sm small" style="max-width: 80%; border-bottom-left-radius: 4px;">
                    <div class="fw-bold text-primary mb-1">ImmigrationPro IA</div>
                    ${data.response}
                </div>
            </div>
        `;
    } catch (err) {
        document.getElementById(loaderId).remove();
        display.innerHTML += `<div class="text-danger small mb-2">Sync Error: AI service unreachable</div>`;
    }
    display.scrollTop = display.scrollHeight;
}

// Inject Chat Snippet
document.addEventListener("DOMContentLoaded", () => {
    const chatHtml = `
        <div id="chatWidget" style="position: fixed; bottom: 30px; right: 30px; z-index: 9999;">
            <div id="chatBox" class="glass-card bg-white shadow-lg d-none" style="width: 350px; height: 500px; display: flex; flex-direction: column; overflow: hidden; border: 1px solid rgba(0,0,0,0.05);">
                <div class="p-3 bg-primary text-white d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <i class="bi bi-robot fs-4 me-2"></i>
                        <div>
                            <div class="fw-bold mb-0 lh-1">AI Assistant</div>
                            <small class="opacity-75">Online • AI Consultant</small>
                        </div>
                    </div>
                    <button class="btn btn-sm text-white" onclick="toggleChat()"><i class="bi bi-dash-lg"></i></button>
                </div>
                <div id="chatMessages" class="p-3 flex-grow-1 overflow-auto bg-light bg-opacity-50" style="background-image: radial-gradient(#4f46e5 0.5px, transparent 0.5px); background-size: 20px 20px;">
                    <div class="mb-3">
                        <div class="d-inline-block bg-white border p-3 rounded-4 shadow-sm small" style="max-width: 80%; border-bottom-left-radius: 4px;">
                            Hello! I am your <b>ImmigrationPro AI</b>. How can I assist you with your visa or documentation today?
                        </div>
                    </div>
                </div>
                <div class="p-3 bg-white border-top">
                    <div class="input-group">
                        <input type="text" id="chatInput" class="form-control border-0 bg-light rounded-pill px-3" placeholder="Type your query..." onkeypress="if(event.key==='Enter') sendMessage()">
                        <button class="btn btn-primary rounded-circle ms-2" style="width: 40px; height: 40px; padding: 0;" onclick="sendMessage()">
                            <i class="bi bi-send-fill" style="margin-left: 2px;"></i>
                        </button>
                    </div>
                </div>
            </div>
            <button class="btn btn-premium rounded-circle shadow-lg mt-3" style="width: 60px; height: 60px; font-size: 1.5rem;" onclick="toggleChat()">
                <i class="bi bi-chat-dots-fill"></i>
            </button>
        </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatHtml);
});
