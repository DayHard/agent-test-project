(() => {
    const boardEl = document.getElementById("board");
    const difficultyEl = document.getElementById("difficulty-selector");
    const newGameButton = document.getElementById("new-game-button");
    const remainingMinesEl = document.getElementById("remaining-mines");
    const flagCountEl = document.getElementById("flag-count");
    const statusEl = document.getElementById("game-status");

    const difficultyLevels = {
        beginner: { label: "Новичок", rows: 9, cols: 9, mines: 10 },
        intermediate: { label: "Любитель", rows: 16, cols: 16, mines: 40 },
        expert: { label: "Профессионал", rows: 16, cols: 30, mines: 99 }
    };

    let game;

    function createGame(levelKey) {
        const level = difficultyLevels[levelKey];
        return {
            levelKey,
            rows: level.rows,
            cols: level.cols,
            mineCount: level.mines,
            board: Array.from({ length: level.rows }, () => Array.from({ length: level.cols }, () => ({ isMine: false, adjacentMines: 0, state: "hidden" }))),
            isGameOver: false,
            isWon: false,
            isFirstClick: true
        };
    }

    function startNewGame() {
        game = createGame(difficultyEl.value);
        render();
    }

    function render() {
        boardEl.innerHTML = "";
        boardEl.style.gridTemplateColumns = `repeat(${game.cols}, 2rem)`;

        for (let row = 0; row < game.rows; row += 1) {
            for (let col = 0; col < game.cols; col += 1) {
                const cell = game.board[row][col];
                const button = document.createElement("button");
                button.type = "button";
                button.className = `cell ${cell.state}`;
                button.dataset.row = String(row);
                button.dataset.col = String(col);
                button.addEventListener("click", () => revealCell(row, col));
                button.addEventListener("contextmenu", event => {
                    event.preventDefault();
                    toggleFlag(row, col);
                });

                if (cell.state === "revealed") {
                    button.classList.add("revealed");
                    button.classList.remove("hidden", "flagged");
                    if (cell.isMine) {
                        button.classList.add("mine");
                        button.textContent = "💣";
                    } else if (cell.adjacentMines > 0) {
                        button.textContent = cell.adjacentMines;
                    }
                } else if (cell.state === "flagged") {
                    button.classList.add("flagged");
                    button.classList.remove("hidden");
                    button.textContent = "🚩";
                }

                boardEl.appendChild(button);
            }
        }

        updateStatus();
    }

    function updateStatus() {
        remainingMinesEl.textContent = String(game.mineCount - countFlags()).padStart(3, "0");
        flagCountEl.textContent = String(countFlags()).padStart(3, "0");
        statusEl.textContent = game.isWon ? "Победа!" : game.isGameOver ? "Игра окончена" : "Играйте";
    }

    function countFlags() {
        return game.board.flat().filter(cell => cell.state === "flagged").length;
    }

    function revealCell(row, col) {
        if (game.isGameOver || game.isWon) {
            return;
        }

        const cell = game.board[row][col];
        if (cell.state === "flagged" || cell.state === "revealed") {
            return;
        }

        if (game.isFirstClick) {
            placeMines(row, col);
            game.isFirstClick = false;
        }

        if (cell.isMine) {
            revealAllMines();
            game.isGameOver = true;
            render();
            return;
        }

        revealArea(row, col);
        if (checkWin()) {
            game.isWon = true;
        }
        render();
    }

    function toggleFlag(row, col) {
        if (game.isGameOver || game.isWon) {
            return;
        }

        const cell = game.board[row][col];
        if (cell.state === "revealed") {
            return;
        }

        cell.state = cell.state === "flagged" ? "hidden" : "flagged";
        render();
    }

    function placeMines(safeRow, safeCol) {
        let placed = 0;
        while (placed < game.mineCount) {
            const row = Math.floor(Math.random() * game.rows);
            const col = Math.floor(Math.random() * game.cols);
            const candidate = game.board[row][col];

            if (candidate.isMine) {
                continue;
            }

            const nearSafeCell = Math.abs(row - safeRow) <= 1 && Math.abs(col - safeCol) <= 1;
            if (nearSafeCell) {
                continue;
            }

            candidate.isMine = true;
            placed += 1;
        }

        calculateAdjacentMines();
    }

    function calculateAdjacentMines() {
        for (let row = 0; row < game.rows; row += 1) {
            for (let col = 0; col < game.cols; col += 1) {
                if (!game.board[row][col].isMine) {
                    game.board[row][col].adjacentMines = countAdjacentMines(row, col);
                }
            }
        }
    }

    function countAdjacentMines(row, col) {
        let count = 0;
        for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
                if (dr === 0 && dc === 0) {
                    continue;
                }

                const nextRow = row + dr;
                const nextCol = col + dc;
                const inside = nextRow >= 0 && nextRow < game.rows && nextCol >= 0 && nextCol < game.cols;
                if (inside && game.board[nextRow][nextCol].isMine) {
                    count += 1;
                }
            }
        }
        return count;
    }

    function revealArea(row, col) {
        const stack = [[row, col]];
        while (stack.length) {
            const [currentRow, currentCol] = stack.pop();
            const cell = game.board[currentRow][currentCol];
            if (cell.state === "revealed" || cell.state === "flagged") {
                continue;
            }

            cell.state = "revealed";
            if (cell.adjacentMines > 0) {
                continue;
            }

            for (let dr = -1; dr <= 1; dr += 1) {
                for (let dc = -1; dc <= 1; dc += 1) {
                    if (dr === 0 && dc === 0) {
                        continue;
                    }

                    const nextRow = currentRow + dr;
                    const nextCol = currentCol + dc;
                    const inside = nextRow >= 0 && nextRow < game.rows && nextCol >= 0 && nextCol < game.cols;
                    const neighbor = inside ? game.board[nextRow][nextCol] : null;
                    if (neighbor && neighbor.state === "hidden" && !neighbor.isMine) {
                        stack.push([nextRow, nextCol]);
                    }
                }
            }
        }
    }

    function revealAllMines() {
        for (let row = 0; row < game.rows; row += 1) {
            for (let col = 0; col < game.cols; col += 1) {
                if (game.board[row][col].isMine) {
                    game.board[row][col].state = "revealed";
                }
            }
        }
    }

    function checkWin() {
        return game.board.flat().every(cell => cell.isMine ? cell.state === "flagged" || cell.state === "revealed" : cell.state === "revealed");
    }

    difficultyEl.addEventListener("change", startNewGame);
    newGameButton.addEventListener("click", startNewGame);

    startNewGame();
})();
