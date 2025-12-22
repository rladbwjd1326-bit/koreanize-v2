/* minigame.js */

document.addEventListener('DOMContentLoaded', () => {
    initGame();
    initTabs();
});

function initTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    const panes = document.querySelectorAll('.tab-pane');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all tabs
            tabs.forEach(t => t.classList.remove('active'));
            // Add active to clicked
            tab.classList.add('active');

            // Hide all panes
            panes.forEach(p => {
                p.style.display = 'none';
                p.classList.remove('active');
            });

            // Show target pane
            const targetId = tab.getAttribute('data-tab');
            const targetPane = document.getElementById(targetId);
            if (targetPane) {
                targetPane.style.display = 'block';
                targetPane.classList.add('active');
            }

            // Special: Trigger resize if Language tab to ensure correct rendering
            if (targetId === 'language') {
                setTimeout(() => {
                     window.dispatchEvent(new Event('resize'));
                }, 50);
            }
        });
    });
}


function initGame() {
    const gameCard = document.getElementById('gameCard');
    const startBtn = document.getElementById('startBtn');

    // Use Global MOCK_QUIZ_DATA or Fallback
    let questions = [];
    if (typeof MOCK_QUIZ_DATA !== 'undefined') {
        questions = MOCK_QUIZ_DATA;
    } else {
        // Fallback if load fails
        questions = [
            {
                question: "대한민국의 수도는 어디일까요?",
                options: ["부산", "서울", "제주", "인천"],
                answer: 1
            }
        ];
    }

    let currentQ = 0;
    let score = 0;

    if (startBtn) {
        startBtn.addEventListener('click', () => {
            loadQuestion(0);
        });
    }

    function loadQuestion(index) {
        currentQ = index;
        const qData = questions[currentQ];

        gameCard.innerHTML = ''; // basic clear

        // Construct HTML
        const container = document.createElement('div');
        container.className = 'quiz-content fade-in';

        container.innerHTML = `
            <div class="round-indicator">Round ${currentQ + 1} / ${questions.length}</div>
            <div class="question-text">${qData.question}</div>
            <div class="options-list"></div>
        `;

        const optionsList = container.querySelector('.options-list');

        qData.options.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = 'option-btn';
            btn.textContent = opt;
            btn.onclick = () => handleAnswer(idx, btn, optionsList);
            optionsList.appendChild(btn);
        });

        gameCard.appendChild(container);
    }

    function handleAnswer(selectedIndex, selectedBtn, listContainer) {
        // Disable all buttons
        const allBtns = listContainer.querySelectorAll('.option-btn');
        allBtns.forEach(b => b.disabled = true);

        const correctIndex = questions[currentQ].answer;

        if (selectedIndex === correctIndex) {
            score++;
            selectedBtn.classList.add('correct');
        } else {
            selectedBtn.classList.add('wrong');
            // Show correct one (optional, but good UX)
            allBtns[correctIndex].classList.add('correct');
        }

        setTimeout(() => {
            if (currentQ < questions.length - 1) {
                loadQuestion(currentQ + 1);
            } else {
                showResult();
            }
        }, 1000);
    }

    function showResult() {
        gameCard.innerHTML = `
            <div class="result-screen fade-in">
                <h3>Game Over!</h3>
                <p>당신의 점수는 <strong>${score} / ${questions.length}</strong> 입니다.</p>
                <button class="action-btn" id="restartBtn">처음으로 돌아가기</button>
            </div>
        `;

        document.getElementById('restartBtn').addEventListener('click', () => {
            score = 0;
            loadQuestion(0);
        });
    }
}
