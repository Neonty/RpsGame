(function () {
    const dialogueText = document.getElementById("dialogue-text");
    const movePicker = document.getElementById("move-picker");
    const container = document.getElementById("rules-container");
    const btnFight = document.getElementById("btn-fight");
    const rulesModal = document.getElementById("rulesModal");
    const moveCountLabel = document.getElementById("move-count-label");

    if (!dialogueText || !movePicker || !container || !btnFight || !rulesModal) return;

    const moves = window.RpsStorage.getMoves();
    if (moveCountLabel) {
        moveCountLabel.textContent = String(moves.length);
    }

    btnFight.addEventListener("click", () => {
        dialogueText.textContent = "Choose your move:";
        movePicker.innerHTML = "";

        moves.forEach(move => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "gb-move-btn";
            btn.textContent = move;
            btn.addEventListener("click", () => {
                dialogueText.textContent = `You selected ${move}! (HMAC play comes in Step 3)`;
            });
            movePicker.appendChild(btn);
        });

        movePicker.classList.remove("d-none");
    });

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
        moves.forEach((rowMove, i) => {
            const tr = tbody.insertRow();
            const th = document.createElement("th");
            th.textContent = rowMove;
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
})();