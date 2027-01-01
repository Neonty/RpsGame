window.RpsStorage = {
    KEY: "rps_moves",
    DEFAULT_MOVES: ["Rock", "Paper", "Scissors"],

    getMoves() {
        try {
            const raw = localStorage.getItem(this.KEY);
            if (!raw) {
                return [...this.DEFAULT_MOVES];
            }

            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length >= 3 && parsed.length % 2 === 1) {
                return parsed;
            }
        } catch {
            // Fall back to default moves
        }
        return [...this.DEFAULT_MOVES];
    },

    saveMoves(moves) {
        localStorage.setItem(this.KEY, JSON.stringify(moves));
    },

    resetMoves() {
        this.saveMoves(this.DEFAULT_MOVES);
        return [...this.DEFAULT_MOVES];
    }
};