(function () {
    const dialogueText = document.getElementById("dialogue-text");
    const movePicker = document.getElementById("move-picker");
    const container = document.getElementById("rules-container");
    const btnFight = document.getElementById("btn-fight");
    const rulesModal = document.getElementById("rulesModal");
    const moveCountLabel = document.getElementById("move-count-label");
    const hmacPreview = document.getElementById("hmac-preview");
    const enemyHp = document.getElementById("enemy-hp");
    const playerHp = document.getElementById("player-hp");

    const MAX_HP = 2;
    let enemyHpValue = MAX_HP;
    let playerHpValue = MAX_HP;

    function updateHpUi() {
        if (enemyHp) enemyHp.style.width = `${(enemyHpValue / MAX_HP) * 100}%`;
        if (playerHp) playerHp.style.width = `${(playerHpValue / MAX_HP) * 100}%`;
    }

    const verifyPanel = document.getElementById("verify-panel");
    const revHmac = document.getElementById("rev-hmac");
    const revKey = document.getElementById("rev-key");
    const revMsg = document.getElementById("rev-msg");
    const verifyResult = document.getElementById("verify-result");
    const btnVerify = document.getElementById("btn-verify");
    const btnNewRound = document.getElementById("btn-new-round");

    if (!dialogueText || !movePicker || !container || !btnFight || !rulesModal) return;

    const moves = window.RpsStorage.getMoves();
    if (moveCountLabel) moveCountLabel.textContent = String(moves.length);

    let currentRoundId = null;
    let lastReveal = null;
    let isBusy = false;

    async function startNewRound() {
        isBusy = true;
        lastReveal = null;
        if (verifyPanel) verifyPanel.classList.add("d-none");
        if (verifyResult) verifyResult.textContent = "";
        if (enemyHpValue === 0 || playerHpValue === 0) {
            enemyHpValue = MAX_HP;
            playerHpValue = MAX_HP;
        }
        updateHpUi();
        if (btnNewRound) btnNewRound.textContent = "NEW ROUND";
        if (hmacPreview) hmacPreview.textContent = "COMMITTING...";
        dialogueText.textContent = "A wild ROBOT appeared!";
        movePicker.classList.add("d-none");

        try {
            const res = await fetch("/api/round/commit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ moves })
            });
            const data = await res.json();
            if (!res.ok) {
                dialogueText.textContent = data.error || "Could not start round.";
                return;
            }
            currentRoundId = data.roundId;
            if (hmacPreview) hmacPreview.textContent = data.hmac;
        } catch {
            dialogueText.textContent = "Network error starting round.";
        } finally {
            isBusy = false;
        }
    }

    async function playMove(userMove) {
        if (isBusy || !currentRoundId) return;
        isBusy = true;
        movePicker.classList.add("d-none");
        dialogueText.textContent = `You used ${userMove}!`;

        try {
            const res = await fetch("/api/round/reveal", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    roundId: currentRoundId,
                    userMove,
                    moves
                })
            });
            const data = await res.json();
            if (!res.ok) {
                dialogueText.textContent = data.error || "Round error. Starting new round...";
                await startNewRound();
                return;
            }

            currentRoundId = null;
            lastReveal = data;

            if (data.result === "WIN") {
                enemyHpValue = Math.max(0, enemyHpValue - 1);
            } else if (data.result === "LOSE") {
                playerHpValue = Math.max(0, playerHpValue - 1);
            }
            updateHpUi();

            const outcomeLine =
                data.result === "WIN" ? "YOU WIN!" :
                    data.result === "LOSE" ? "YOU LOSE!" : "IT'S A DRAW!";

            let battleLine = `You: ${data.userMove} | ROBOT: ${data.computerMove}. ${outcomeLine}`;

            if (enemyHpValue === 0) {
                battleLine += " ROBOT fainted!";
                if (btnNewRound) btnNewRound.textContent = "NEW BATTLE";
            } else if (playerHpValue === 0) {
                battleLine += " PLAYER fainted!";
                if (btnNewRound) btnNewRound.textContent = "NEW BATTLE";
            }

            dialogueText.textContent = battleLine;

            if (verifyPanel && revHmac && revKey && revMsg) {
                revHmac.textContent = data.hmac;
                revKey.textContent = data.key;
                revMsg.textContent = data.message;
                verifyPanel.classList.remove("d-none");
            }
        } catch {
            dialogueText.textContent = "Network error revealing round.";
        } finally {
            isBusy = false;
        }
    }

    async function computeHmacSha256Hex(keyText, messageText) {
        const encoder = new TextEncoder();
        const cryptoKey = await crypto.subtle.importKey(
            "raw",
            encoder.encode(keyText),
            { name: "HMAC", hash: "SHA-256" },
            false,
            ["sign"]
        );
        const signature = await crypto.subtle.sign("HMAC", cryptoKey, encoder.encode(messageText));
        return Array.from(new Uint8Array(signature))
            .map(b => b.toString(16).padStart(2, "0"))
            .join("");
    }

    btnFight.addEventListener("click", () => {
        if (isBusy) return;
        if (!currentRoundId) {
            dialogueText.textContent = "Press NEW ROUND first!";
            return;
        }
        dialogueText.textContent = "Choose your move:";
        movePicker.innerHTML = "";
        moves.forEach(move => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "gb-move-btn";
            btn.textContent = move;
            btn.addEventListener("click", () => playMove(move));
            movePicker.appendChild(btn);
        });
        movePicker.classList.remove("d-none");
    });

    if (btnVerify) {
        btnVerify.addEventListener("click", async () => {
            if (!lastReveal || !verifyResult) return;
            const computed = await computeHmacSha256Hex(lastReveal.key, lastReveal.message);
            const isMatch = computed === lastReveal.hmac;
            verifyResult.textContent = isMatch
                ? `MATCH ✓ Computed: ${computed}`
                : `MISMATCH ✗ Computed: ${computed}`;
        });
    }

    if (btnNewRound) {
        btnNewRound.addEventListener("click", startNewRound);
    }

    rulesModal.addEventListener("show.bs.modal", () => {
        const n = moves.length;
        const k = (n - 1) / 2;
        const table = document.createElement("table");
        table.className = "table gb-rules-table mb-0";

        const thead = table.createTHead();
        const hrow = thead.insertRow();
        hrow.insertCell().textContent = "YOU \\ BOT";
        moves.forEach(m => {
            const th = document.createElement("th");
            th.textContent = m;
            hrow.appendChild(th);
        });

        const tbody = table.createTBody();
        moves.forEach((_, i) => {
            const tr = tbody.insertRow();
            const th = document.createElement("th");
            th.textContent = moves[i];
            tr.appendChild(th);

            moves.forEach((_, j) => {
                const td = tr.insertCell();
                const diff = (i - j + n) % n;
                if (diff === 0) {
                    td.textContent = "DRAW";
                    td.className = "gb-draw";
                } else if (diff <= k) {
                    td.textContent = "WIN";
                    td.className = "gb-win";
                } else {
                    td.textContent = "LOSE";
                    td.className = "gb-lose";
                }
            });
        });

        container.innerHTML = "";
        container.appendChild(table);
    });

    startNewRound();
})();