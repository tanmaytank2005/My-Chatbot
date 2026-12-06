
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const chatMessages = document.getElementById("chatMessages");
const welcome = document.getElementById("welcome");
const sendBtn = document.getElementById("sendBtn");
const themeBtn = document.getElementById("themeBtn");

// Conversation memory for the current page session
const messages = [
    {
        role: "system",
        content: "You are Jarvis, a helpful, friendly and intelligent personal AI assistant. Give clear and useful answers."
    }
];

// Add a message to the screen safely
function addMessage(text, sender) {
    const div = document.createElement("div");

    div.classList.add("message");
    div.classList.add(
        sender === "user" ? "user-message" : "ai-message"
    );

    div.textContent = text;
    chatMessages.appendChild(div);

    window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
    });

    return div;
}

// Send message to FastAPI
chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = userInput.value.trim();

    if (!message || sendBtn.disabled) return;

    welcome.style.display = "none";

    addMessage(message, "user");

    messages.push({
        role: "user",
        content: message
    });

    userInput.value = "";
    sendBtn.disabled = true;

    const loading = addMessage("Jarvis is thinking...", "ai");

    try {
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                messages: messages
            })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(data.error || "Server error");
        }

        loading.textContent = data.ai_response;

        messages.push({
            role: "assistant",
            content: data.ai_response
        });

    } catch (error) {
        loading.textContent =
            "Sorry, I could not connect to my AI model. " +
            error.message;

        messages.pop();
    } finally {
        sendBtn.disabled = false;
        userInput.focus();
    }
});

// Enter sends; Shift + Enter creates a new line
userInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});

// Dark and light theme switch
themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("light");

    const isLight = document.body.classList.contains("light");

    localStorage.setItem("jarvis-theme", isLight ? "light" : "dark");
});

if (localStorage.getItem("jarvis-theme") === "light") {
    document.body.classList.add("light");
}
