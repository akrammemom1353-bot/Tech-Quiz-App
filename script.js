let quizData = [];
let currentIndex = 0;
let score = 0;
let time = 10;
let timer;
let answered = false;

const questionEl = document.getElementById("question");
const optionsEl = document.querySelectorAll(".option");
const scoreEl = document.getElementById("score");
const progressBar = document.getElementById("progressBar");
const timeEl = document.getElementById("time");
const resultBox = document.getElementById("result");

const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const counterEl = document.getElementById("counter");

const bestEl = document.getElementById("best");
const bestResultEl = document.getElementById("bestResult");

/* ===== START QUIZ ===== */
function startQuiz() {
    startScreen.classList.add("hidden");
    quizScreen.classList.remove("hidden");
    loadQuizFromAPI();
}

/* ===== LOAD QUIZ ===== */
async function loadQuizFromAPI() {
    currentIndex = 0;
    score = 0;
    scoreEl.innerText = 0;
    resultBox.classList.add("hidden");
    document.getElementById("options").style.display = "block";

    const category = document.getElementById("category").value;
    const res = await fetch(
        `https://opentdb.com/api.php?amount=5&category=${category}&type=multiple`
    );
    const data = await res.json();
    quizData = data.results;

    loadQuestion();
}

/* ===== LOAD QUESTION ===== */
function loadQuestion() {
    answered = false;
    optionsEl.forEach(btn => btn.disabled = false);

    resetTimer();
    time = 10;
    timeEl.innerText = time;
    timeEl.style.color = "";

    let q = quizData[currentIndex];
    questionEl.innerHTML = q.question;

    counterEl.innerText = `Question ${currentIndex + 1} / ${quizData.length}`;

    let options = [...q.incorrect_answers, q.correct_answer];
    options.sort(() => Math.random() - 0.5);

    optionsEl.forEach((btn, i) => {
        btn.innerHTML = options[i];
        btn.dataset.answer = options[i];
        btn.style.background = "";
    });

    progressBar.style.width =
        ((currentIndex + 1) / quizData.length) * 100 + "%";

    startTimer();
}

/* ===== TIMER ===== */
function startTimer() {
    timer = setInterval(() => {
        time--;
        timeEl.innerText = time;

        if (time <= 3) {
            timeEl.style.color = "red";
            timeEl.style.fontWeight = "bold";
        }

        if (time === 0) nextQuestion();
    }, 1000);
}

function resetTimer() {
    clearInterval(timer);
}

/* ===== CHECK ANSWER ===== */
function checkAnswer(button) {
    if (answered) return;
    answered = true;

    resetTimer();
    optionsEl.forEach(btn => btn.disabled = true);

    let correct = quizData[currentIndex].correct_answer;

    if (button.dataset.answer === correct) {
        score++;
        scoreEl.innerText = score;
    }

    optionsEl.forEach(btn => {
        if (btn.dataset.answer === correct) {
            btn.style.background = "lightgreen";
        } else if (btn === button) {
            btn.style.background = "tomato";
        }
    });
}

/* ===== NEXT QUESTION ===== */
function nextQuestion() {
    resetTimer();
    currentIndex++;

    if (currentIndex < quizData.length) {
        loadQuestion();
    } else {
        showResult();
    }
}

/* ===== RESULT ===== */
function showResult() {
    document.getElementById("options").style.display = "none";
    resultBox.classList.remove("hidden");

    let percent = Math.floor((score / quizData.length) * 100);
    document.getElementById("finalScore").innerText =
        `${score} / ${quizData.length}`;
    document.getElementById("percentage").innerText = percent;

    let best = localStorage.getItem("bestScore") || 0;
    if (percent > best) {
        localStorage.setItem("bestScore", percent);
        best = percent;
    }

    bestResultEl.innerText = best;
    bestEl.innerText = best;
}

/* ===== THEME ===== */
function toggleTheme() {
    document.body.classList.toggle("dark");
}

/* ===== KEYBOARD SUPPORT (1–4) ===== */
document.addEventListener("keydown", (e) => {
    if (e.key >= "1" && e.key <= "4") {
        optionsEl[e.key - 1]?.click();
    }
});

/* ===== LOAD BEST SCORE ON START ===== */
bestEl.innerText = localStorage.getItem("bestScore") || 0;
