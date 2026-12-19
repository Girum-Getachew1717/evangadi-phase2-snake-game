const canvas = document.querySelector(".canvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.querySelector(".score");
const restartBtn = document.getElementById("restart-btn");
const controlBtns = document.querySelectorAll(".ctrl-btn");

const scale = 20;
const rows = canvas.height / scale;
const columns = canvas.width / scale;

let snake = [];
let food = {};
let score = 0;
let d = "right";
let playGame = null;

function randomFood() {
  return {
    x: Math.floor(Math.random() * columns) * scale,
    y: Math.floor(Math.random() * rows) * scale,
  };
}

function startGame() {
  if (playGame) clearInterval(playGame);
  snake = [
    {
      x: Math.floor(columns / 2) * scale,
      y: Math.floor(rows / 2) * scale,
    },
  ];
  food = randomFood();
  score = 0;
  d = "right";
  scoreEl.textContent = "Score: 0";
  playGame = setInterval(draw, 100);
}

function setDirection(newDir) {
  if (newDir === "left" && d !== "right") {
    d = "left";
  } else if (newDir === "up" && d !== "down") {
    d = "up";
  } else if (newDir === "right" && d !== "left") {
    d = "right";
  } else if (newDir === "down" && d !== "up") {
    d = "down";
  }
}

document.addEventListener("keydown", (event) => {
  const key = event.keyCode;
  if (key === 37) {
    event.preventDefault();
    setDirection("left");
  } else if (key === 38) {
    event.preventDefault();
    setDirection("up");
  } else if (key === 39) {
    event.preventDefault();
    setDirection("right");
  } else if (key === 40) {
    event.preventDefault();
    setDirection("down");
  }
});

// On-screen touch/click controls
controlBtns.forEach((btn) => {
  const handlePress = (e) => {
    e.preventDefault();
    setDirection(btn.dataset.dir);
  };
  btn.addEventListener("touchstart", handlePress, { passive: false });
  btn.addEventListener("click", handlePress);
});

// Swipe gestures on the canvas
let touchStartX = 0;
let touchStartY = 0;

canvas.addEventListener(
  "touchstart",
  (e) => {
    const touch = e.touches[0];
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
  },
  { passive: true }
);

canvas.addEventListener(
  "touchend",
  (e) => {
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartX;
    const dy = touch.clientY - touchStartY;
    const minSwipe = 20;

    if (Math.abs(dx) < minSwipe && Math.abs(dy) < minSwipe) return;

    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? "right" : "left");
    } else {
      setDirection(dy > 0 ? "down" : "up");
    }
  },
  { passive: true }
);

restartBtn.addEventListener("click", startGame);

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < snake.length; i++) {
    ctx.fillStyle = i == 0 ? "#4caf50" : "#fff";
    ctx.strokeStyle = "red";
    ctx.fillRect(snake[i].x, snake[i].y, scale, scale);
    ctx.strokeRect(snake[i].x, snake[i].y, scale, scale);
  }

  // draw food
  ctx.fillStyle = "#ff5252";
  ctx.fillRect(food.x, food.y, scale, scale);

  // old head position
  let snakeX = snake[0].x;
  let snakeY = snake[0].y;

  // move in current direction
  if (d == "left") snakeX -= scale;
  if (d == "up") snakeY -= scale;
  if (d == "right") snakeX += scale;
  if (d == "down") snakeY += scale;

  // wrap around edges
  if (snakeX >= canvas.width) {
    snakeX = 0;
  }
  if (snakeY >= canvas.height) {
    snakeY = 0;
  }
  if (snakeX < 0) {
    snakeX = canvas.width - scale;
  }
  if (snakeY < 0) {
    snakeY = canvas.height - scale;
  }

  // eat food
  if (snakeX == food.x && snakeY == food.y) {
    score++;
    scoreEl.textContent = "Score: " + score;
    food = randomFood();
  } else {
    snake.pop();
  }

  let newHead = {
    x: snakeX,
    y: snakeY,
  };

  // game over if snake hits itself
  if (eatSelf(newHead, snake)) {
    clearInterval(playGame);
    ctx.fillStyle = "#fff";
    ctx.font = "30px Arial";
    ctx.fillText("Game Over!", canvas.width / 2 - 80, canvas.height / 2);
    return;
  }

  snake.unshift(newHead);
}

function eatSelf(head, array) {
  for (let i = 0; i < array.length; i++) {
    if (head.x == array[i].x && head.y == array[i].y) {
      return true;
    }
  }
  return false;
}

startGame();
