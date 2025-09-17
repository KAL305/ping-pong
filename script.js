const canvas = document.getElementById('pong');
const ctx = canvas.getContext('2d');

const paddleWidth = 15, paddleHeight = 100;
const ballRadius = 10;
const player = {
  x: 10,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight,
  score: 0,
  speed: 6,
};
const computer = {
  x: canvas.width - paddleWidth - 10,
  y: canvas.height / 2 - paddleHeight / 2,
  width: paddleWidth,
  height: paddleHeight,
  score: 0,
  speed: 4,
};
const ball = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  radius: ballRadius,
  speed: 5,
  velocityX: 5 * (Math.random() > 0.5 ? 1 : -1),
  velocityY: 5 * (Math.random() * 2 - 1),
};

function drawRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function drawCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
}
function drawText(text, x, y, color) {
  ctx.fillStyle = color;
  ctx.font = "32px Courier New";
  ctx.fillText(text, x, y);
}
function resetBall() {
  ball.x = canvas.width / 2;
  ball.y = canvas.height / 2;
  ball.velocityX *= -1;
  ball.velocityY = 5 * (Math.random() * 2 - 1);
}
function collision(b, p) {
  return (
    b.x - b.radius < p.x + p.width &&
    b.x + b.radius > p.x &&
    b.y - b.radius < p.y + p.height &&
    b.y + b.radius > p.y
  );
}
function updateScoreboard() {
  document.getElementById('player-score').textContent = player.score;
  document.getElementById('computer-score').textContent = computer.score;
}
function moveComputer() {
  let target = ball.y - computer.height / 2;
  if (computer.y < target) {
    computer.y += computer.speed;
    if (computer.y > target) computer.y = target;
  } else if (computer.y > target) {
    computer.y -= computer.speed;
    if (computer.y < target) computer.y = target;
  }
  computer.y = Math.max(0, Math.min(canvas.height - computer.height, computer.y));
}
function draw() {
  drawRect(0, 0, canvas.width, canvas.height, "#000"); // background
  drawRect(player.x, player.y, player.width, player.height, "#fff");
  drawRect(computer.x, computer.y, computer.width, computer.height, "#fff");
  drawCircle(ball.x, ball.y, ball.radius, "#fff");
  // draw center line
  for (let i = 0; i < canvas.height; i += 30) {
    drawRect(canvas.width / 2 - 2, i, 4, 15, "#888");
  }
}

function update() {
  ball.x += ball.velocityX;
  ball.y += ball.velocityY;

  // Top/Bottom wall collision
  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    ball.velocityY *= -1;
  }
  if (ball.y + ball.radius > canvas.height) {
    ball.y = canvas.height - ball.radius;
    ball.velocityY *= -1;
  }

  // Player paddle collision
  if (collision(ball, player)) {
    ball.x = player.x + player.width + ball.radius;
    ball.velocityX *= -1.05;
    ball.velocityY += (ball.y - (player.y + player.height / 2)) * 0.2;
  }

  // Computer paddle collision
  if (collision(ball, computer)) {
    ball.x = computer.x - ball.radius;
    ball.velocityX *= -1.05;
    ball.velocityY += (ball.y - (computer.y + computer.height / 2)) * 0.2;
  }

  // Score
  if (ball.x - ball.radius < 0) {
    computer.score++;
    updateScoreboard();
    resetBall();
  } else if (ball.x + ball.radius > canvas.width) {
    player.score++;
    updateScoreboard();
    resetBall();
  }

  moveComputer();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// Mouse control (maps mouse Y to paddle Y)
canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  let mouseY = e.clientY - rect.top;
  player.y = mouseY - player.height / 2;
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));
});

// Keyboard control
document.addEventListener('keydown', e => {
  if (e.key === 'ArrowUp') {
    player.y -= player.speed * 3;
    player.y = Math.max(0, player.y);
  } else if (e.key === 'ArrowDown') {
    player.y += player.speed * 3;
    player.y = Math.min(canvas.height - player.height, player.y);
  }
});

// Start game
updateScoreboard();
gameLoop();