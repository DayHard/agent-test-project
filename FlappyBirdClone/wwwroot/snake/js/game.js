(() => {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("score");
    const highScoreEl = document.getElementById("high-score");
    const overlay = document.getElementById("overlay");
    const overlayTitle = document.getElementById("overlay-title");
    const overlayMessage = document.getElementById("overlay-message");

    const GRID_SIZE = 20;
    const TILE_COUNT = canvas.width / GRID_SIZE;
    const TICK_MS = 120;
    const HIGH_SCORE_KEY = "snakeHighScore";

    const Direction = {
        Up: { x: 0, y: -1 },
        Down: { x: 0, y: 1 },
        Left: { x: -1, y: 0 },
        Right: { x: 1, y: 0 }
    };

    let snake;
    let direction;
    let nextDirection;
    let food;
    let score;
    let highScore;
    let tickId;
    let paused;
    let gameOver;

    function init() {
        snake = [
            { x: 8, y: 10 },
            { x: 7, y: 10 },
            { x: 6, y: 10 }
        ];
        direction = Direction.Right;
        nextDirection = Direction.Right;
        food = spawnFood();
        score = 0;
        highScore = Number(localStorage.getItem(HIGH_SCORE_KEY) || 0);
        paused = false;
        gameOver = false;

        scoreEl.textContent = score;
        highScoreEl.textContent = highScore;
        hideOverlay();

        if (tickId) {
            clearInterval(tickId);
        }

        tickId = setInterval(tick, TICK_MS);
        draw();
    }

    function spawnFood() {
        let candidate;

        do {
            candidate = {
                x: Math.floor(Math.random() * TILE_COUNT),
                y: Math.floor(Math.random() * TILE_COUNT)
            };
        } while (snake.some(segment => segment.x === candidate.x && segment.y === candidate.y));

        return candidate;
    }

    function tick() {
        if (paused || gameOver) {
            return;
        }

        direction = nextDirection;
        const head = snake[0];
        const newHead = {
            x: head.x + direction.x,
            y: head.y + direction.y
        };

        if (isCollision(newHead)) {
            endGame();
            return;
        }

        snake.unshift(newHead);

        if (newHead.x === food.x && newHead.y === food.y) {
            score += 10;
            scoreEl.textContent = score;

            if (score > highScore) {
                highScore = score;
                highScoreEl.textContent = highScore;
                localStorage.setItem(HIGH_SCORE_KEY, String(highScore));
            }

            food = spawnFood();
        } else {
            snake.pop();
        }

        draw();
    }

    function isCollision(point) {
        if (point.x < 0 || point.y < 0 || point.x >= TILE_COUNT || point.y >= TILE_COUNT) {
            return true;
        }

        return snake.some(segment => segment.x === point.x && segment.y === point.y);
    }

    function draw() {
        ctx.fillStyle = "#0a140d";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        drawGrid();
        drawFood();
        drawSnake();
    }

    function drawGrid() {
        ctx.strokeStyle = "rgba(76, 175, 80, 0.08)";
        ctx.lineWidth = 1;

        for (let i = 0; i <= TILE_COUNT; i += 1) {
            const pos = i * GRID_SIZE;
            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, pos);
            ctx.lineTo(canvas.width, pos);
            ctx.stroke();
        }
    }

    function drawSnake() {
        snake.forEach((segment, index) => {
            const isHead = index === 0;
            ctx.fillStyle = isHead ? "#81c784" : "#4caf50";
            ctx.fillRect(
                segment.x * GRID_SIZE + 1,
                segment.y * GRID_SIZE + 1,
                GRID_SIZE - 2,
                GRID_SIZE - 2
            );
        });
    }

    function drawFood() {
        ctx.fillStyle = "#ff5252";
        ctx.beginPath();
        ctx.arc(
            food.x * GRID_SIZE + GRID_SIZE / 2,
            food.y * GRID_SIZE + GRID_SIZE / 2,
            GRID_SIZE / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
    }

    function endGame() {
        gameOver = true;
        showOverlay("Game Over", `Final score: ${score}. Press Enter to restart.`);
    }

    function togglePause() {
        if (gameOver) {
            return;
        }

        paused = !paused;

        if (paused) {
            showOverlay("Paused", "Press Space to resume.");
        } else {
            hideOverlay();
        }
    }

    function showOverlay(title, message) {
        overlayTitle.textContent = title;
        overlayMessage.textContent = message;
        overlay.classList.remove("hidden");
    }

    function hideOverlay() {
        overlay.classList.add("hidden");
    }

    function setDirection(newDirection) {
        const opposite =
            (direction === Direction.Up && newDirection === Direction.Down) ||
            (direction === Direction.Down && newDirection === Direction.Up) ||
            (direction === Direction.Left && newDirection === Direction.Right) ||
            (direction === Direction.Right && newDirection === Direction.Left);

        if (!opposite) {
            nextDirection = newDirection;
        }
    }

    document.addEventListener("keydown", (event) => {
        switch (event.key) {
            case "ArrowUp":
            case "w":
            case "W":
                event.preventDefault();
                setDirection(Direction.Up);
                break;
            case "ArrowDown":
            case "s":
            case "S":
                event.preventDefault();
                setDirection(Direction.Down);
                break;
            case "ArrowLeft":
            case "a":
            case "A":
                event.preventDefault();
                setDirection(Direction.Left);
                break;
            case "ArrowRight":
            case "d":
            case "D":
                event.preventDefault();
                setDirection(Direction.Right);
                break;
            case " ":
                event.preventDefault();
                togglePause();
                break;
            case "Enter":
                if (gameOver) {
                    init();
                }
                break;
            default:
                break;
        }
    });

    init();
})();
