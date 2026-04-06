/**
 * AI Immigration Assistant - Premium Component
 * Provides instant guidance and mock intelligence for immigration paths.
 */

class AIAssistant {
    constructor() {
        this.isOpen = false;
        this.responses = {
            "canada": "Canada offers Express Entry (FSW, CEC, FSTP) and various Provincial Nominee Programs (PNP). Would you like to check your CRS score?",
            "australia": "Australia uses a points-based system (Subclass 189, 190, 491). You need at least 65 points to be eligible. Want to see the points table?",
            "uk": "The UK recently moved to a points-based system. Skilled Worker visas and Student visas are the most common paths.",
            "usa": "The US has various paths: H-1B, EB-1, EB-2 (NIW), or Family-based. EB-2 NIW is currently high in demand for professionals.",
            "hello": "Hello! I am your AI Immigration Assistant. How can I help you today?",
            "default": "I'm still learning about that, but I can guide you through Canada, Australia, UK, and USA immigration paths! Try asking about 'Canada' or 'Australia'."
        };
        this.init();
    }

    init() {
        this.injectStyles();
        this.render();
    }

    injectStyles() {
        const styles = `
            .ai-fab {
                position: fixed;
                bottom: 30px;
                right: 30px;
                width: 60px;
                height: 60px;
                background: linear-gradient(135deg, #0d6efd 0%, #6610f2 100%);
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
                font-size: 24px;
                cursor: pointer;
                box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                z-index: 10001;
                transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            }
            .ai-fab:hover { transform: scale(1.1) rotate(5deg); }
            
            .ai-chat-card {
                position: fixed;
                bottom: 100px;
                right: 30px;
                width: 350px;
                height: 500px;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(15px);
                border-radius: 24px;
                box-shadow: 0 20px 50px rgba(0,0,0,0.15);
                display: none;
                flex-direction: column;
                overflow: hidden;
                z-index: 10000;
                transform-origin: bottom right;
                transition: all 0.3s ease;
                border: 1px solid rgba(255,255,255,0.3);
            }
            .ai-chat-header {
                background: linear-gradient(90deg, #0d6efd, #6610f2);
                color: white;
                padding: 20px;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }
            .ai-chat-body {
                flex: 1;
                padding: 20px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            .ai-msg {
                max-width: 80%;
                padding: 10px 15px;
                border-radius: 18px;
                font-size: 14px;
                line-height: 1.4;
            }
            .ai-msg-bot { background: #f0f2f5; align-self: flex-start; border-bottom-left-radius: 4px; color: #1c1e21; }
            .ai-msg-user { background: #0d6efd; color: white; align-self: flex-end; border-bottom-right-radius: 4px; }
            
            .ai-chat-footer {
                padding: 15px;
                background: white;
                border-top: 1px solid #eee;
                display: flex;
                gap: 10px;
            }
            .ai-input {
                flex: 1;
                border: 1px solid #ddd;
                border-radius: 20px;
                padding: 8px 15px;
                outline: none;
            }
        `;
        const styleSheet = document.createElement("style");
        styleSheet.innerText = styles;
        document.head.appendChild(styleSheet);
    }

    render() {
        const fab = document.createElement("div");
        fab.className = "ai-fab";
        fab.innerHTML = '<i class="bi bi-robot"></i>';
        fab.onclick = () => this.toggle();
        document.body.appendChild(fab);

        const card = document.createElement("div");
        card.className = "ai-chat-card";
        card.id = "aiChatCard";
        card.innerHTML = `
            <div class="ai-chat-header">
                <div class="d-flex align-items-center gap-2">
                    <i class="bi bi-stars fs-4"></i>
                    <span class="fw-bold">AI Immigration Assistant</span>
                </div>
                <i class="bi bi-dash-lg cursor-pointer" onclick="aiAssistant.toggle()"></i>
            </div>
            <div class="ai-chat-body" id="aiChatBody">
                <div class="ai-msg ai-msg-bot">Hello! I'm your Immigration Assistant. How can I help you today?</div>
            </div>
            <div class="ai-chat-footer">
                <input type="text" class="ai-input" id="aiInputField" placeholder="Type your question..." />
                <button class="btn btn-primary btn-sm rounded-circle" onclick="aiAssistant.send()">
                    <i class="bi bi-send-fill"></i>
                </button>
            </div>
        `;
        document.body.appendChild(card);

        // Enter key support
        document.getElementById("aiInputField").addEventListener("keypress", (e) => {
            if (e.key === "Enter") this.send();
        });
    }

    toggle() {
        const card = document.getElementById("aiChatCard");
        this.isOpen = !this.isOpen;
        card.style.display = this.isOpen ? "flex" : "none";
    }

    send() {
        const input = document.getElementById("aiInputField");
        const body = document.getElementById("aiChatBody");
        const text = input.value.trim();
        if (!text) return;

        // User message
        const userMsg = document.createElement("div");
        userMsg.className = "ai-msg ai-msg-user";
        userMsg.innerText = text;
        body.appendChild(userMsg);
        input.value = "";

        // Bot response
        setTimeout(() => {
            const lowText = text.toLowerCase();
            let reply = this.responses.default;
            
            for (const key in this.responses) {
                if (lowText.includes(key)) {
                    reply = this.responses[key];
                    break;
                }
            }

            const botMsg = document.createElement("div");
            botMsg.className = "ai-msg ai-msg-bot";
            botMsg.innerText = reply;
            body.appendChild(botMsg);
            body.scrollTop = body.scrollHeight;
        }, 600);
    }
}

const aiAssistant = new AIAssistant();
window.aiAssistant = aiAssistant;
