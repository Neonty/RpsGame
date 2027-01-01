(function () {
    const moveList = document.getElementById("move-list");
    const btnAdd = document.getElementById("btn-add-move");
    const btnReset = document.getElementById("btn-reset-moves");
    const btnSave = document.getElementById("btn-save-moves");
    const errorBox = document.getElementById("validation-error");
    const rulesPreview = document.getElementById("rules-preview");
    const previewMeta = document.getElementById("preview-meta");

    if (!moveList || !btnAdd || !btnReset || !btnSave || !errorBox || !rulesPreview || !previewMeta) return;

    const MAX_LEN = 24;

    function getCurrentMoves() {
        return Array.from(moveList.querySelectorAll(".gb-move-input"))
            .map(input => input.value.trim());
    }

    function validate(moves) {
        if (moves.length < 3) return "At least 3 moves are required.";
        if (moves.length % 2 === 0) return `Count is ${moves.length}. Must be ODD (3, 5, 7, ...).`;
        if (moves.some(m => m.length === 0)) return "Move names cannot be empty.";
        if (moves.some(m => m.length > MAX_LEN)) return `Each name must be ${MAX_LEN} chars or fewer.`;

        const lower = moves.map(m => m.toLowerCase());
        if (new Set(lower).size !== lower.length) return "Move names must be unique.";

        return null;
    }

    function updateValidationAndPreview() {
        const moves = getCurrentMoves();
        const error = validate(moves);

        if (error) {
            errorBox.textContent = error;
            errorBox.classList.remove("d-none");
            btnSave.disabled = true;
            previewMeta.textContent = `${moves.length} moves (fix error to preview)`;
            rulesPreview.innerHTML = "";
            return;
        }

        errorBox.classList.add("d-none");
        btnSave.disabled = false;

        const n = moves.length;
        const k = (n - 1) / 2;
        previewMeta.textContent = `N = ${n}, K = ${k} (beats prev ${k})`;
        rulesPreview.innerHTML = "";

        moves.forEach((move, i) => {
            const beats = [];
            for (let step = 1; step <= k; step++) {
                beats.push(moves[(i - step + n) % n]);
            }
            const li = document.createElement("li");
            li.textContent = `${move} beats ${beats.join(", ")}`;
            rulesPreview.appendChild(li);
        });
    }

    function createMoveRow(name) {
        const li = document.createElement("li");
        li.className = "gb-settings-row";

        const handle = document.createElement("span");
        handle.className = "gb-drag-handle";
        handle.textContent = "≡";
        handle.title = "Drag to reorder";

        const indexBadge = document.createElement("span");
        indexBadge.className = "gb-row-index";
        indexBadge.style.fontSize = "9px";

        const input = document.createElement("input");
        input.type = "text";
        input.className = "gb-move-input";
        input.maxLength = MAX_LEN;
        input.value = name;
        input.addEventListener("input", updateValidationAndPreview);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "gb-btn-retro";
        removeBtn.textContent = "X";
        removeBtn.title = "Remove move";
        removeBtn.addEventListener("click", () => {
            li.remove();
            refreshIndices();
            updateValidationAndPreview();
        });

        li.append(handle, indexBadge, input, removeBtn);
        return li;
    }

    function refreshIndices() {
        moveList.querySelectorAll(".gb-row-index").forEach((el, idx) => {
            el.textContent = `${idx + 1}.`;
        });
    }

    function renderAll(moves) {
        moveList.innerHTML = "";
        moves.forEach(name => moveList.appendChild(createMoveRow(name)));
        refreshIndices();
        updateValidationAndPreview();
    }

    async function fetchRandomName() {
        const existing = getCurrentMoves().filter(Boolean);
        const params = new URLSearchParams();
        existing.forEach(name => params.append("exclude", name));

        try {
            const res = await fetch(`/api/moves/random-name?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                if (data.name) return data.name;
            }
        } catch {
            // Fallback below if network request fails
        }
        return `Vortex ${Math.floor(Math.random() * 90 + 10)}`;
    }

    btnAdd.addEventListener("click", async () => {
        btnAdd.disabled = true;
        try {
            const name = await fetchRandomName();
            moveList.appendChild(createMoveRow(name));
            refreshIndices();
            updateValidationAndPreview();
        } finally {
            btnAdd.disabled = false;
        }
    });

    btnReset.addEventListener("click", () => {
        renderAll(window.RpsStorage.DEFAULT_MOVES);
    });

    btnSave.addEventListener("click", () => {
        const moves = getCurrentMoves();
        if (validate(moves)) return;
        window.RpsStorage.saveMoves(moves);
        window.location.href = "/";
    });

    // Drag-and-drop reorder
    Sortable.create(moveList, {
        handle: ".gb-drag-handle",
        animation: 150,
        ghostClass: "gb-sortable-ghost",
        onEnd: () => {
            refreshIndices();
            updateValidationAndPreview();
        }
    });

    renderAll(window.RpsStorage.getMoves());
})();