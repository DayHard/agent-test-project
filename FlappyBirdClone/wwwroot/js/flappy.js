(() => {
    const canvas = document.getElementById("game-canvas");
    const ctx = canvas.getContext("2d");
    const scoreEl = document.getElementById("score");
    const bestScoreEl = document.getElementById("best-score");
    const overlay = document.getElementById("overlay");
    const overlayTitle = document.getElementById("overlay-title");
    const overlayMessage = document.getElementById("overlay-message");
    const statusBanner = document.getElementById("status-banner");

    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;
    const BEST_KEY = "flappy-best-score";
    const PIPE_WIDTH = 70;
    const PIPE_GAP = 170;
    const PIPE_SPEED = 2.8;
    const GRAVITY = 0.38;
    const FLAP_FORCE = -6.9;

    let bird;
    let pipes;
    let score;
    let bestScore;
    let running;
    let gameOver;
    let lastTime;

    function resetGame() {
        bird = { x: 110, y: HEIGHT / 2, radius: 16, velocity: 0 };
        pipes = [];
        score = 0;
        running = false;
        gameOver = false;
        lastTime = performance.now();
        scoreEl.textContent = score;
        bestScoreEl.textContent = bestScore;
        overlay.classList.add("hidden");
        overlay.classList.remove("visible");
        overlayTitle.textContent = "Flappy Bird";
        overlayMessage.textContent = "Нажми пробел или кликни по экрану, чтобы начать.";
        statusBanner.textContent = "Нажми пробел или кликни по экрану, чтобы начать.";
    }

    function startGame() {
        if (running || gameOver) {
            return;
        }

        running = true;
        overlay.classList.add("hidden");
        overlay.classList.remove("visible");
        statusBanner.textContent = "Прыгай, чтобы не врезаться в трубы.";
    }

    function flap() {
        if (!running && !gameOver) {
            startGame();
        }

        if (gameOver) {
            resetGame();
            startGame();
            return;
        }

        if (!running) {
            return;
        }

        bird.velocity = FLAP_FORCE;
    }

    function restartGame() {
        resetGame();
        startGame();
    }

    function spawnPipe() {
        const minHeight = 80;
        const maxHeight = HEIGHT - minHeight - PIPE_GAP - 90;
        const gapY = minHeight + Math.random() * maxHeight;
        pipes.push({ x: WIDTH + 40, top: gapY - PIPE_GAP, bottom: gapY, passed: false });
    }

    function update(delta) {
        if (!running || gameOver) {
            return;
        }

        bird.velocity += GRAVITY * delta;
        bird.y += bird.velocity * delta;

        if (bird.y - bird.radius <= 0 || bird.y + bird.radius >= HEIGHT - 60) {
            endGame();
            return;
        }

        if (pipes.length === 0 || pipes[pipes.length - 1].x < WIDTH - 190) {
            spawnPipe();
        }

        pipes.forEach(pipe => {
            pipe.x -= PIPE_SPEED * delta;
            if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
                pipe.passed = true;
                score += 1;
                scoreEl.textContent = score;
                bestScore = Math.max(bestScore, score);
                bestScoreEl.textContent = bestScore;
                localStorage.setItem(BEST_KEY, String(bestScore));
            }
        });

        pipes = pipes.filter(pipe => pipe.x + PIPE_WIDTH > -20);

        const hitPipe = pipes.some(pipe => {
            const withinX = bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + PIPE_WIDTH;
            const hitTop = bird.y - bird.radius < pipe.top;
            const hitBottom = bird.y + bird.radius > pipe.bottom;
            return withinX && (hitTop || hitBottom);
        });

        if (hitPipe) {
            endGame();
        }
    }

    function draw() {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawBackground();
        drawPipes();
        drawBird();
        drawGround();
    }

    function drawBackground() {
        ctx.fillStyle = "#7dd8ff";
        ctx.fillRect(0, 0, WIDTH, HEIGHT - 60);
        ctx.fillStyle = "#8aca5a";
        ctx.fillRect(0, HEIGHT - 60, WIDTH, 60);
    }

    function drawPipes() {
        pipes.forEach(pipe => {
            ctx.fillStyle = "#4caf50";
            ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
            ctx.fillRect(pipe.x, pipe.bottom, PIPE_WIDTH, HEIGHT - 60 - pipe.bottom);
            ctx.strokeStyle = "#2e7d32";
            ctx.strokeRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
            ctx.strokeRect(pipe.x, pipe.bottom, PIPE_WIDTH, HEIGHT - 60 - pipe.bottom);
        });
    }

    function drawBird() {
        ctx.beginPath();
        ctx.arc(bird.x, bird.y, bird.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#ffeb3b";
        ctx.fill();
        ctx.fillStyle = "#f57f17";
        ctx.beginPath();
        ctx.arc(bird.x + 7, bird.y - 2, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    function drawGround() {
        ctx.fillStyle = "#8d6e63";
        ctx.fillRect(0, HEIGHT - 60, WIDTH, 60);
    }

    function endGame() {
        if (gameOver) {
            return;
        }

        gameOver = true;
        running = false;
        overlay.classList.remove("hidden");
        overlay.classList.add("visible");
        overlayTitle.textContent = "Поражение";
        overlayMessage.textContent = `Ты набрал ${score} очков. Нажми Enter, чтобы сыграть снова.`;
        statusBanner.textContent = `Ты набрал ${score} очков. Нажми Enter, чтобы сыграть снова.`;
    }

    function loop(time) {
        const delta = Math.min(1.6, (time - lastTime) / 16.67);
        lastTime = time;
        update(delta);
        draw();
        requestAnimationFrame(loop);
    }

    canvas.addEventListener("click", () => flap());
    document.addEventListener("keydown", (event) => {
        if (event.code === "Space") {
            event.preventDefault();
            flap();
        }

        if (event.code === "Enter" && gameOver) {
            restartGame();
        }
    });

    bestScore = Number(localStorage.getItem(BEST_KEY) || 0);
    resetGame();
    requestAnimationFrame(loop);
})();
