// GAMEBOARD (MODULE)
const Gameboard = (() => {
  let board = ["", "", "", "", "", "", "", "", ""];

  const getBoard = () => board;
  const setMark = (index, mark) => {
    if (board[index] === "") board[index] = mark;
  };
  const reset = () => board = ["", "", "", "", "", "", "", "", ""];

  return { getBoard, setMark, reset };
})();

// PLAYER FACTORY
const Player = (name, mark) => ({ name, mark });

// GAME CONTROLLER (MODULE)
const GameController = (() => {
  let players;
  let currentPlayer;
  let gameOver = false;

  let score = JSON.parse(localStorage.getItem("score")) || { X: 0, O: 0 };

  const start = (playerName) => {
    players = [
      Player(playerName || "You", "X"),
      Player("Computer", "O")
    ];
    currentPlayer = players[0];
    gameOver = false;
    Gameboard.reset();
    DisplayController.render();
    DisplayController.updateScore(score);
    DisplayController.setStatus(`${currentPlayer.name}'s turn`);
  };

  const playRound = (index) => {
    if (gameOver || Gameboard.getBoard()[index] !== "") return;

    Gameboard.setMark(index, currentPlayer.mark);
    DisplayController.render();

    if (checkWinner(currentPlayer.mark)) {
      score[currentPlayer.mark]++;
      localStorage.setItem("score", JSON.stringify(score));
      DisplayController.updateScore(score);
      DisplayController.setStatus(`${currentPlayer.name} wins!`);
      gameOver = true;
      return;
    }

    if (Gameboard.getBoard().every(cell => cell !== "")) {
      DisplayController.setStatus("It's a tie!");
      gameOver = true;
      return;
    }

    currentPlayer = players[1];
    aiMove();
  };

  const aiMove = () => {
    const bestMove = minimax(Gameboard.getBoard(), "O").index;
    Gameboard.setMark(bestMove, "O");
    DisplayController.render();

    if (checkWinner("O")) {
      score.O++;
      localStorage.setItem("score", JSON.stringify(score));
      DisplayController.updateScore(score);
      DisplayController.setStatus("Computer wins!");
      gameOver = true;
      return;
    }

    currentPlayer = players[0];
    DisplayController.setStatus(`${currentPlayer.name}'s turn`);
  };

  const checkWinner = (mark) => {
    const b = Gameboard.getBoard();
    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    return wins.some(c => c.every(i => b[i] === mark));
  };

  return { start, playRound };
})();

// DISPLAY CONTROLLER (MODULE)
const DisplayController = (() => {
  const boardDiv = document.getElementById("board");
  const status = document.getElementById("status");

  const render = () => {
    boardDiv.innerHTML = "";
    Gameboard.getBoard().forEach((mark, index) => {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.textContent = mark;
      cell.addEventListener("click", () => GameController.playRound(index));
      boardDiv.appendChild(cell);
    });
  };

  const setStatus = (msg) => status.textContent = msg;

  const updateScore = (score) => {
    document.getElementById("score-x").textContent = score.X;
    document.getElementById("score-o").textContent = score.O;
  };

  return { render, setStatus, updateScore };
})();

// MINIMAX AI
function minimax(board, player) {
  const empty = board
    .map((v, i) => v === "" ? i : null)
    .filter(v => v !== null);

  if (winner(board, "X")) return { score: -10 };
  if (winner(board, "O")) return { score: 10 };
  if (empty.length === 0) return { score: 0 };

  const moves = [];

  for (let i of empty) {
    const move = {};
    move.index = i;
    board[i] = player;

    const result = minimax(board, player === "O" ? "X" : "O");
    move.score = result.score;

    board[i] = "";
    moves.push(move);
  }

  return player === "O"
    ? moves.reduce((a, b) => a.score > b.score ? a : b)
    : moves.reduce((a, b) => a.score < b.score ? a : b);
}

function winner(board, mark) {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return wins.some(c => c.every(i => board[i] === mark));
}

// EVENTS
document.getElementById("start").addEventListener("click", () => {
  const name = document.getElementById("player-name").value;
  GameController.start(name);
});

document.getElementById("restart").addEventListener("click", () => {
  GameController.start(document.getElementById("player-name").value);
});
