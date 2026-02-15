let gameState = {
  board: ["", "", "", "", "", "", "", "", ""],
  currentPlayer: "X",
  gameActive: false,
  playerXName: "",
  playerOName: "",
  scores: {
    X: 0,
    O: 0,
    draws: 0,
  },
};

const playerSetup = document.getElementById("player-setup");
const gameStatusSection = document.getElementById("game-status-section");
const playerXNameInput = document.getElementById("player-x-name");
const playerONameInput = document.getElementById("player-o-name");
const startGameBtn = document.getElementById("start-game-btn");
const errorMessage = document.getElementById("error-message");
const boardLockedOverlay = document.getElementById("board-locked");
const cells = document.querySelectorAll(".cell");
const turnText = document.getElementById("turn-text");
const turnIndicator = document.getElementById("turn-indicator");
const resetBtn = document.getElementById("reset-btn");
const changePlayersBtn = document.getElementById("change-players-btn");
const messageOverlay = document.getElementById("message-overlay");
const messageIcon = document.getElementById("message-icon");
const messageText = document.getElementById("message-text");
const messageSubtext = document.getElementById("message-subtext");
const playAgainBtn = document.getElementById("play-again-btn");
const newPlayersBtn = document.getElementById("new-players-btn");

const labelX = document.getElementById("label-x");
const labelO = document.getElementById("label-o");
const scoreX = document.getElementById("score-x");
const scoreO = document.getElementById("score-o");
const scoreDraw = document.getElementById("score-draw");

const probXLabel = document.getElementById("prob-x-label");
const probOLabel = document.getElementById("prob-o-label");
const probXValue = document.getElementById("prob-x-value");
const probOValue = document.getElementById("prob-o-value");
const probXBar = document.getElementById("prob-x-bar");
const probOBar = document.getElementById("prob-o-bar");

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

startGameBtn.addEventListener("click", startGame);
changePlayersBtn.addEventListener("click", changePlayers);
resetBtn.addEventListener("click", resetRound);
playAgainBtn.addEventListener("click", playAgain);
newPlayersBtn.addEventListener("click", changePlayers);

cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

playerXNameInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") playerONameInput.focus();
});

playerONameInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") startGame();
});

function startGame() {
  const nameX = playerXNameInput.value.trim();
  const nameO = playerONameInput.value.trim();

  if (!nameX || !nameO) {
    showError("⚠️ Please enter both player names");
    return;
  }

  if (nameX.toLowerCase() === nameO.toLowerCase()) {
    showError("⚠️ Player names must be different");
    return;
  }

  gameState.playerXName = nameX;
  gameState.playerOName = nameO;
  gameState.gameActive = true;

  labelX.textContent = nameX;
  labelO.textContent = nameO;
  probXLabel.textContent = nameX;
  probOLabel.textContent = nameO;

  playerSetup.style.display = "none";
  gameStatusSection.style.display = "block";
  boardLockedOverlay.classList.add("hidden");

  cells.forEach((cell) => (cell.disabled = false));

  updateTurnText();
  updateProbabilities();

  errorMessage.textContent = "";
}

function showError(message) {
  errorMessage.textContent = message;
  setTimeout(() => {
    errorMessage.textContent = "";
  }, 3000);
}

function handleCellClick(e) {
  const index = e.target.dataset.index;

  if (!gameState.gameActive || gameState.board[index] !== "") {
    return;
  }

  gameState.board[index] = gameState.currentPlayer;
  e.target.textContent = gameState.currentPlayer;
  e.target.classList.add(gameState.currentPlayer.toLowerCase());

  if (checkWinner()) {
    handleWin();
    return;
  }

  if (checkDraw()) {
    handleDraw();
    return;
  }

  gameState.currentPlayer = gameState.currentPlayer === "X" ? "O" : "X";
  updateTurnText();
  updateProbabilities();
}

function checkWinner() {
  for (let combination of winningCombinations) {
    const [a, b, c] = combination;
    if (
      gameState.board[a] &&
      gameState.board[a] === gameState.board[b] &&
      gameState.board[a] === gameState.board[c]
    ) {
      highlightWinningCells(combination);
      return true;
    }
  }
  return false;
}

function highlightWinningCells(combination) {
  combination.forEach((index) => {
    cells[index].classList.add("winning");
  });
}

function checkDraw() {
  return gameState.board.every((cell) => cell !== "");
}

function handleWin() {
  gameState.gameActive = false;
  const winnerName =
    gameState.currentPlayer === "X"
      ? gameState.playerXName
      : gameState.playerOName;

  gameState.scores[gameState.currentPlayer]++;
  updateScoreBoard();

  setTimeout(() => {
    showMessage(
      "🏆",
      `${winnerName} Wins!`,
      "Congratulations on your victory!",
    );
  }, 800);
}

function handleDraw() {
  gameState.gameActive = false;

  gameState.scores.draws++;
  updateScoreBoard();

  setTimeout(() => {
    showMessage("🤝", "It's a Draw!", "Well played by both players!");
  }, 500);
}

function updateScoreBoard() {
  scoreX.textContent = gameState.scores.X;
  scoreO.textContent = gameState.scores.O;
  scoreDraw.textContent = gameState.scores.draws;
}

function updateTurnText() {
  const currentPlayerName =
    gameState.currentPlayer === "X"
      ? gameState.playerXName
      : gameState.playerOName;
  turnText.textContent = `${currentPlayerName}'s Turn (${gameState.currentPlayer})`;

  if (gameState.currentPlayer === "X") {
    turnIndicator.style.background = "#00e6e6";
    turnIndicator.style.boxShadow = "0 0 10px #00e6e6";
  } else {
    turnIndicator.style.background = "#ff6b6b";
    turnIndicator.style.boxShadow = "0 0 10px #ff6b6b";
  }
}

function updateProbabilities() {
  const emptyCells = gameState.board.filter((cell) => cell === "").length;

  if (emptyCells === 9) {
    updateProbabilityDisplay(50, 50);
    return;
  }

  const xWinPaths = countWinningPaths("X");
  const oWinPaths = countWinningPaths("O");

  const total = xWinPaths + oWinPaths || 1;
  const xProb = Math.round((xWinPaths / total) * 100);
  const oProb = Math.round((oWinPaths / total) * 100);

  updateProbabilityDisplay(xProb, oProb);
}

function countWinningPaths(player) {
  let paths = 0;
  const opponent = player === "X" ? "O" : "X";

  for (let combination of winningCombinations) {
    const [a, b, c] = combination;
    const cells = [gameState.board[a], gameState.board[b], gameState.board[c]];

    const playerCells = cells.filter((cell) => cell === player).length;
    const opponentCells = cells.filter((cell) => cell === opponent).length;

    if (opponentCells > 0) continue;

    if (playerCells === 2) paths += 10;
    else if (playerCells === 1) paths += 3;
    else paths += 1;
  }

  return paths;
}

function updateProbabilityDisplay(xProb, oProb) {
  probXValue.textContent = `${xProb}%`;
  probOValue.textContent = `${oProb}%`;
  probXBar.style.width = `${xProb}%`;
  probOBar.style.width = `${oProb}%`;
}

function resetRound() {
  gameState.board = ["", "", "", "", "", "", "", "", ""];
  gameState.currentPlayer = "X";
  gameState.gameActive = true;

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o", "winning");
    cell.disabled = false;
  });

  updateTurnText();
  updateProbabilities();
  closeMessage();
}

function playAgain() {
  resetRound();
}

function changePlayers() {
  gameState = {
    board: ["", "", "", "", "", "", "", "", ""],
    currentPlayer: "X",
    gameActive: false,
    playerXName: "",
    playerOName: "",
    scores: {
      X: 0,
      O: 0,
      draws: 0,
    },
  };

  playerXNameInput.value = "";
  playerONameInput.value = "";

  cells.forEach((cell) => {
    cell.textContent = "";
    cell.classList.remove("x", "o", "winning");
    cell.disabled = true;
  });

  updateScoreBoard();

  playerSetup.style.display = "flex";
  gameStatusSection.style.display = "none";
  boardLockedOverlay.classList.remove("hidden");

  closeMessage();

  playerXNameInput.focus();
}

function showMessage(icon, text, subtext) {
  messageIcon.textContent = icon;
  messageText.textContent = text;
  messageSubtext.textContent = subtext;
  messageOverlay.classList.add("show");
}

function closeMessage() {
  messageOverlay.classList.remove("show");
}

document.addEventListener("DOMContentLoaded", () => {
  playerXNameInput.focus();
});
