const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');
const score1El = document.getElementById('score1');
const score2El = document.getElementById('score2');
const startMsg = document.getElementById('startMsg');

// O'yin sozlamalari
const paddleWidth = 12;
const paddleHeight = 100;
const ballSize = 12;
const paddleSpeed = 8;
const initialBallSpeed = 6;
let state = 'start'; // 'start', 'playing'

// O'yinchilar va to'p obyektlari
const player1 = {
    x: 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    color: '#f0f',
    dy: 0,
    score: 0
};

const player2 = {
    x: canvas.width - paddleWidth - 20,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    color: '#0ff',
    dy: 0,
    score: 0
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: ballSize,
    height: ballSize,
    speed: initialBallSpeed,
    dx: initialBallSpeed,
    dy: initialBallSpeed * 0.7,
    color: '#fff'
};

// Shakllar chizish funksiyalari
function drawRect(x, y, w, h, color) {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, w, h, 6);
    context.fill();
    
    // Yoritish effekti (Glow effect)
    context.shadowBlur = 10;
    context.shadowColor = color;
    context.fillRect(x, y, w, h);
    context.shadowBlur = 0; // Reset
}

function drawCircle(x, y, r, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(x, y, r, 0, Math.PI * 2, false);
    context.fill();
    
    context.shadowBlur = 10;
    context.shadowColor = color;
    context.fill();
    context.shadowBlur = 0;
}

function drawNet() {
    for (let i = 0; i <= canvas.height; i += 25) {
        drawRect(canvas.width / 2 - 2, i, 4, 15, 'rgba(255, 255, 255, 0.4)');
    }
}

function resetBall(scorer) {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = initialBallSpeed;
    
    // To'pni gol o'tkazgan tomonga yo'naltirish
    ball.dx = (scorer === 1) ? -initialBallSpeed : initialBallSpeed;
    // Y yo'nalishi tasodifiy bo'ladi
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * (initialBallSpeed - 2);
}

function updateScore() {
    score1El.textContent = player1.score;
    score2El.textContent = player2.score;
}

function update() {
    if (state !== 'playing') return;

    // O'yinchilarni harakatlantirish
    player1.y += player1.dy;
    player2.y += player2.dy;

    // Devordan o'tib ketmaslik
    if (player1.y < 0) player1.y = 0;
    if (player1.y > canvas.height - player1.height) player1.y = canvas.height - player1.height;
    if (player2.y < 0) player2.y = 0;
    if (player2.y > canvas.height - player2.height) player2.y = canvas.height - player2.height;

    // To'p harakati
    ball.x += ball.dx;
    ball.y += ball.dy;

    // To'pning uski va pastki devorlarga urilishi
    if (ball.y + ball.height > canvas.height || ball.y - ball.height < 0) {
        ball.dy = -ball.dy;
    }

    // Gol tekshirish
    if (ball.x - ball.width < 0) {
        player2.score++;
        updateScore();
        resetBall(1); // 1-o'yinchi gol o'tkazib yubordi
    } else if (ball.x + ball.width > canvas.width) {
        player1.score++;
        updateScore();
        resetBall(2); // 2-o'yinchi gol o'tkazib yubordi
    }

    // To'pning raketkaga urilishi tekshiruvi
    let player = (ball.x < canvas.width / 2) ? player1 : player2;

    if (ball.x - ball.width < player.x + player.width &&
        ball.x + ball.width > player.x &&
        ball.y + ball.height > player.y &&
        ball.y - ball.height < player.y + player.height) {
        
        // Raketkaning qayeriga urilganini aniqlash (markaziga nisbatan)
        let collidePoint = ball.y - (player.y + player.height / 2);
        collidePoint = collidePoint / (player.height / 2); // -1 dan 1 gacha qiymat
        
        let angleRad = (Math.PI / 4) * collidePoint; // Maksimal burchak 45 gradus
        let direction = (ball.x < canvas.width / 2) ? 1 : -1;

        ball.dx = direction * ball.speed * Math.cos(angleRad);
        ball.dy = ball.speed * Math.sin(angleRad);
        
        // To'p tezligini oshirish
        ball.speed += 0.5;
    }
}

function render() {
    // Orqa fonni tozalash
    context.clearRect(0, 0, canvas.width, canvas.height);
    
    // To'rni chizish
    drawNet();
    
    // Raketkalarni chizish
    drawRect(player1.x, player1.y, player1.width, player1.height, player1.color);
    drawRect(player2.x, player2.y, player2.width, player2.height, player2.color);
    
    // To'pni chizish
    drawCircle(ball.x, ball.y, ball.width, ball.color);
}

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// Tugmalarni boshqarish
document.addEventListener('keydown', (e) => {
    // O'yinni boshlash
    if (e.code === 'Space' && state === 'start') {
        state = 'playing';
        startMsg.classList.add('hidden');
    }

    switch(e.key) {
        case 'w': case 'W':
        case 'ц': case 'Ц': // Cyrillic support
            player1.dy = -paddleSpeed;
            break;
        case 's': case 'S':
        case 'ы': case 'Ы':
            player1.dy = paddleSpeed;
            break;
        case 'ArrowUp':
            player2.dy = -paddleSpeed;
            break;
        case 'ArrowDown':
            player2.dy = paddleSpeed;
            break;
    }
});

document.addEventListener('keyup', (e) => {
    switch(e.key) {
        case 'w': case 'W':
        case 'ц': case 'Ц':
        case 's': case 'S':
        case 'ы': case 'Ы':
            player1.dy = 0;
            break;
        case 'ArrowUp':
        case 'ArrowDown':
            player2.dy = 0;
            break;
    }
});

// Birinchi kadrni chizish
render();
requestAnimationFrame(gameLoop);
