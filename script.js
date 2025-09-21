document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const scorePrevEl = document.getElementById('score-prev');
    const scoreHighEl = document.getElementById('score-high');
    const messageEl = document.getElementById('message');
    // Get the new button element
    const actionButton = document.getElementById('action-button');

    // Game settings
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 220;
    const innerRadius = 190;
    const centerCircleRadius = 8;
    const handLength = 170;
    const handWidth = 16;
    const handTipRadius = 8;
    const quadrantColors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f'];

    // Game state variables
    let score = 0;
    let highScore = 0;
    let lastScore = 0;
    let handAngle = 0;
    let prevAngle = 0;
    let handColor;
    let handDirection = 1;
    let gameSpeed = 1.5;
    let isPlaying = false;
    let gameOver = false;

    // Drawing Functions (No changes here)
    function drawRing() {
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, (i * Math.PI) / 2, ((i + 1) * Math.PI) / 2);
            ctx.closePath();
            ctx.fillStyle = quadrantColors[i];
            ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(centerX, centerY, innerRadius, 0, 2 * Math.PI);
        ctx.fillStyle = '#34495e';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(centerX, centerY, centerCircleRadius, 0, 2 * Math.PI);
        ctx.fillStyle = handColor;
        ctx.fill();
    }

    function drawHand() {
        const angleInRadians = (handAngle * Math.PI) / 180;
        const endX = centerX + handLength * Math.cos(angleInRadians);
        const endY = centerY + handLength * Math.sin(angleInRadians);
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(endX, endY);
        ctx.strokeStyle = handColor;
        ctx.lineWidth = handWidth;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(endX, endY, handTipRadius, 0, 2 * Math.PI);
        ctx.fillStyle = handColor;
        ctx.fill();
    }

    // Game Logic Functions (No changes here)
    function getQuadrantFromAngle(angle) {
        const normalizedAngle = (angle % 360 + 360) % 360;
        return Math.floor(normalizedAngle / 90);
    }
    function chooseNewHandColor() {
        const currentColor = handColor;
        const availableColors = quadrantColors.filter(color => color !== currentColor);
        handColor = availableColors[Math.floor(Math.random() * availableColors.length)];
    }
    function resetGame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        score = 0;
        handAngle = -90;
        prevAngle = -90;
        gameSpeed = 1.5;
        handDirection = 1;
        isPlaying = false;
        gameOver = false;
        handColor = quadrantColors[Math.floor(Math.random() * 4)];
        scoreEl.textContent = `Score: ${score}`;
        messageEl.textContent = 'Press Spacebar or Tap Button';
        drawRing();
        drawHand();
    }
    function handleSuccess() {
        score++;
        scoreEl.textContent = `Score: ${score}`;
        gameSpeed += 0.15;
        handDirection *= -1;
        chooseNewHandColor();
    }
    function handleFailure() {
        isPlaying = false;
        gameOver = true;
        messageEl.innerHTML = `Game Over!<br>Final Score: ${score}<br>Press Spacebar or Tap Button`;
        messageEl.style.display = 'block';

        lastScore = score;
        if (lastScore > highScore) {
            highScore = lastScore;
        }
        scorePrevEl.textContent = `Last Score: ${lastScore}`;
        scoreHighEl.textContent = `High Score: ${highScore}`;
    }

    // Main Game Loop (No changes here)
    function gameLoop() {
        if (!isPlaying) return;
        prevAngle = handAngle;
        handAngle += gameSpeed * handDirection;
        const prevQuadrant = getQuadrantFromAngle(prevAngle);
        const currentQuadrant = getQuadrantFromAngle(handAngle);
        const targetQuadrant = quadrantColors.indexOf(handColor);
        if (prevQuadrant !== currentQuadrant && prevQuadrant === targetQuadrant) {
            handleFailure();
            return;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawRing();
        drawHand();
        requestAnimationFrame(gameLoop);
    }
    
    // --- New Central Action Handler ---
    /**
     * This function contains the core logic for a player's action,
     * whether it's from a key press or a button tap.
     */
    function handleAction() {
        if (isPlaying) {
            const currentQuadrant = getQuadrantFromAngle(handAngle);
            const targetQuadrant = quadrantColors.indexOf(handColor);
            if (currentQuadrant === targetQuadrant) {
                handleSuccess();
            } else {
                handleFailure();
            }
        }
        else if(!gameOver) {
            isPlaying = true;
            messageEl.style.display = 'none';
            gameLoop();
        }
        else {
            resetGame();
        }
    }

    // --- Updated Event Listeners ---
    // Listener for the spacebar
    window.addEventListener('keydown', (e) => {
        if (e.code === 'Space') {
            e.preventDefault();
            handleAction(); // Calls the central handler
        }
    });

    // Listener for the mobile button (click for desktop, touchstart for mobile)
    actionButton.addEventListener('click', handleAction);
    actionButton.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevents a "double tap" issue on mobile
        handleAction();
    });

    // Initial draw to show the starting screen
    // Update message text for clarity
    resetGame();
});