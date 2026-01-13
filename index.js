const prgBar = document.getElementById("question-progress-bar");
const body = document.body;

let currentQuestionNumber;
let score;

let tryCount = 1;

const selectQuizUl = document.getElementById("subject-switch-ul");
let quizData = [];

const toggleThemeBtns = document.querySelectorAll(".toggle-theme-container");

const quizView = document.querySelector(".quiz-view");
const iconImgs = document.querySelectorAll(".topic-icon");
const startMenuView = document.querySelector(".start-menu-view");

const titleSpans = document.querySelectorAll(".quiz-title-container span");

const questionList = document.getElementById("question-list-container");
const questionNumberText = document.getElementById("question-number-text");
const questionText = document.getElementById("question");
const resultView = document.querySelector(".result-view");
const resultScore = document.getElementById("result-score");

const playAgainBtn = document.getElementById("play-again-btn");
playAgainBtn.addEventListener("click", startQuiz);

/* -------------------------------------------------------- */
toggleThemeBtns.forEach((btn) => btn.addEventListener("click", toggleTheme));

function toggleTheme() {
  const newTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  document.body.dataset.theme = newTheme;
  window.localStorage.setItem("theme", newTheme);
  toggleThemeBtns.forEach((btn) => btn.classList.toggle("set-moon-icon"));
}

function setColorTheme() {
  if (!window.localStorage.getItem("theme")) {
    window.localStorage.setItem("theme", "light");
  }
  const currentTheme = window.localStorage.getItem("theme");
  document.body.dataset.theme = currentTheme;
}
/* --------------------------------------------------------- */

async function start() {
  showStartMenuView();
  setColorTheme();
  quizData = await getQuizData();
  startQuiz();
}

function startQuiz() {
  selectQuizUl.replaceChildren();
  currentQuestionNumber = 1;
  score = 0;
  showStartMenuView();
  renderCategories(quizData);
}

async function getQuizData() {
  try {
    const response = await fetch("./data.json");
    const data = await response.json();
    console.log("successfuly fetched quiz data");
    return data.quizzes;
  } catch (error) {
    console.log("Something went wrong fetching the data:", error);
    return [];
  }
}

function renderCategories(quizData) {
  quizData.forEach((quiz) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    const img = document.createElement("img");
    const sp = document.createElement("span");

    btn.addEventListener("click", () => selectCategory(quiz));

    img.className = `${quiz.title.toLowerCase()}-icon-background topic-icon`;
    img.src = quiz.icon;

    sp.classList = "text-preset-4";
    sp.textContent = quiz.title;

    btn.appendChild(img);
    btn.appendChild(sp);
    li.appendChild(btn);
    selectQuizUl.appendChild(li);
  });
}

function selectCategory(quiz) {
  showQuizView(quiz);
}

function getOptionLetter(index) {
  let str = "ABCD";
  return str.charAt(index);
}

function updateProgressBar(quiz, currentQuestionNumber) {
  const barProgress =
    ((currentQuestionNumber - 1) / quiz.questions.length) * 100;
  prgBar.style.width = `${barProgress}%`;
}

function renderQuestions(quiz, currentQuestionNumber) {
  tryCount = 1;
  questionList.replaceChildren();
  updateProgressBar(quiz, currentQuestionNumber);
  questionNumberText.textContent = `Question ${currentQuestionNumber} out of ${quiz.questions.length}`;
  questionText.textContent = quiz.questions[currentQuestionNumber - 1].question;
  const options = quiz.questions[currentQuestionNumber - 1].options;
  const answer = quiz.questions[currentQuestionNumber - 1].answer;
  options.forEach((option, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    const img = document.createElement("img");
    const div = document.createElement("div");
    const letterSp = document.createElement("span");
    const optionSp = document.createElement("span");

    const imgUrl =
      option === answer
        ? "assets/images/icon-correct.svg"
        : "assets/images/icon-incorrect.svg";
    img.src = imgUrl;
    img.className = "topic-icon display-none";
    btn.dataset.option = option;

    btn.addEventListener("click", () => {
      checkAnswer(quiz, option, answer);
    });

    letterSp.textContent = getOptionLetter(index);
    letterSp.className = "option-letter topic-icon";

    optionSp.classList = "text-preset-4";
    optionSp.textContent = option;
    div.appendChild(letterSp);
    div.appendChild(optionSp);

    btn.appendChild(div);
    btn.appendChild(img);
    li.appendChild(btn);

    questionList.appendChild(li);
  });
}

function checkAnswer(quiz, option, answer) {
  const isRightAnswer = option === answer ? true : false;

  const btn = document.querySelector(`[data-option="${option}"]`);
  const letterSp = document.querySelector(`[data-option="${option}"] span`);
  const isCorrectImg = document.querySelector(`[data-option="${option}"] img`);
  isCorrectImg.classList.remove("display-none");
  if (!isRightAnswer) {
    btn.classList.add("wrong-answer");
    letterSp.classList.add("wrong");
    tryCount++;
  } else {
    btn.classList.add("right-answer");
    letterSp.classList.add("right");
    if (tryCount == 1) {
      score++;
    }

    currentQuestionNumber++;
    setTimeout(() => {
      if (currentQuestionNumber > quiz.questions.length) {
        showResultView();
      } else {
        showNextQuestion(quiz, currentQuestionNumber);
      }
    }, 250);
  }
}

function showQuizView(quiz) {
  document.querySelector(".start-menu-view").classList.add("display-none");

  quizView.classList.toggle("display-none");

  iconImgs.forEach((img) => {
    img.src = quiz.icon;
    img.className = `${quiz.title.toLowerCase()}-icon-background topic-icon`;
  });

  titleSpans.forEach((sp) => (sp.textContent = quiz.title));

  renderQuestions(quiz, currentQuestionNumber);
}

function showResultView() {
  quizView.classList.toggle("display-none");
  resultView.classList.toggle("display-none");
  resultScore.textContent = score;
}
function showStartMenuView() {
  quizView.classList.add("display-none");
  resultView.classList.add("display-none");
  startMenuView.classList.remove("display-none");
}

function showNextQuestion(quiz, currentQuestionNumber) {
  renderQuestions(quiz, currentQuestionNumber);
}

start();
