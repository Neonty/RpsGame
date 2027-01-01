(function () {
    const form = document.getElementById("bot-form");
    const input = document.getElementById("bot-input");
    const sendBtn = document.getElementById("bot-send");
    const log = document.getElementById("bot-messages");

    if (!form || !input || !sendBtn || !log) return;

    function addMessage(text, isUser) {
        const div = document.createElement("div");
        div.className = `gb-bot-msg ${isUser ? "gb-bot-msg-user" : "gb-bot-msg-ai"}`;
        div.textContent = text;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
        return div;
    }

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const question = input.value.trim();
        if (!question) return;

        addMessage(question, true);
        input.value = "";
        sendBtn.disabled = true;

        const pending = addMessage("THINKING...", false);
        const moves = window.RpsStorage.getMoves();

        try {
            const res = await fetch("/api/bot/ask", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question, moves })
            });
            const data = await res.json();
            pending.textContent = res.ok
                ? data.answer
                : (data.error || "Could not get an answer.");
        } catch {
            pending.textContent = "Network error contacting bot.";
        } finally {
            sendBtn.disabled = false;
            input.focus();
        }
    });
})();