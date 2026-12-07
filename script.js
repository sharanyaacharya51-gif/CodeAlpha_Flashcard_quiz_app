
const starterCards = [
    {
        question: "What does HTML stand for?",
        answer: "HyperText Markup Language"
    },
    {
        question: "What does CSS stand for?",
        answer: "Cascading Style Sheets"
    },
    {
        question: "What is JavaScript used for?",
        answer: "JavaScript makes websites interactive and dynamic."
    },
    {
        question: "What is Python?",
        answer: "Python is a high-level, general-purpose programming language."
    },
    {
        question: "What is Artificial Intelligence?",
        answer: "Artificial Intelligence is the ability of machines to perform tasks that usually require human intelligence."
    }
];

let cards = loadCards();
let currentIndex = 0;
let showingAnswer = false;

const flashcard = document.getElementById("flashcard");
const cardLabel = document.getElementById("cardLabel");
const cardContent = document.getElementById("cardContent");
const cardHint = document.getElementById("cardHint");

const totalCards = document.getElementById("totalCards");
const currentCard = document.getElementById("currentCard");
const status = document.getElementById("status");
const cardCount = document.getElementById("cardCount");
const progressBar = document.getElementById("progressBar");

const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const revealBtn = document.getElementById("revealBtn");

const form = document.getElementById("flashcardForm");
const questionInput = document.getElementById("questionInput");
const answerInput = document.getElementById("answerInput");
const editIndex = document.getElementById("editIndex");

const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");
const cardList = document.getElementById("cardList");

function loadCards() {
    try {
        const saved = localStorage.getItem("flashlyCards");
        if (saved !== null) {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                return parsed.filter(card =>
                    card &&
                    typeof card.question === "string" &&
                    typeof card.answer === "string"
                );
            }
        }
    } catch (error) {
        console.error("Could not load saved flashcards:", error);
    }

    return starterCards.map(card => ({ ...card }));
}

function saveCards() {
    try {
        localStorage.setItem("flashlyCards", JSON.stringify(cards));
    } catch (error) {
        alert("Your browser could not save the flashcards.");
    }
}

function updateDashboard() {
    totalCards.textContent = cards.length;
    currentCard.textContent = cards.length ? currentIndex + 1 : 0;
    status.textContent = cards.length ? "Learning!" : "Add cards";

    cardCount.textContent = cards.length
        ? `Card ${currentIndex + 1} of ${cards.length}`
        : "Card 0 of 0";

    const progress = cards.length
        ? ((currentIndex + 1) / cards.length) * 100
        : 0;

    progressBar.style.width = progress + "%";
}

function displayCard() {
    if (cards.length === 0) {
        cardLabel.textContent = "NO FLASHCARDS";
        cardContent.textContent = "Add your first flashcard below! ✨";
        cardHint.textContent = "Your learning journey starts here.";
        revealBtn.textContent = "Show Answer";
        showingAnswer = false;
        updateDashboard();
        return;
    }

    const card = cards[currentIndex];

    cardLabel.textContent = showingAnswer ? "ANSWER" : "QUESTION";
    cardContent.textContent = showingAnswer
        ? card.answer
        : card.question;

    cardHint.textContent = showingAnswer
        ? "✨ Great job! Click to see the question."
        : "👆 Click to reveal answer";

    revealBtn.textContent = showingAnswer
        ? "Show Question"
        : "Show Answer";

    updateDashboard();
}

function toggleAnswer() {
    if (cards.length === 0) return;

    showingAnswer = !showingAnswer;
    displayCard();
}

function nextCard() {
    if (cards.length === 0) return;

    currentIndex = (currentIndex + 1) % cards.length;
    showingAnswer = false;
    displayCard();
}

function previousCard() {
    if (cards.length === 0) return;

    currentIndex = (currentIndex - 1 + cards.length) % cards.length;
    showingAnswer = false;
    displayCard();
}

function resetForm() {
    form.reset();
    editIndex.value = "";
    formTitle.textContent = "➕ Add a New Flashcard";
    saveBtn.textContent = "+ Add Flashcard";
    cancelBtn.hidden = true;
}

function renderCardList() {
    cardList.innerHTML = "";

    if (cards.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-message";
        message.textContent = "No flashcards yet. Add one to get started!";
        cardList.appendChild(message);
        return;
    }

    cards.forEach((card, index) => {
        const item = document.createElement("div");
        item.className = "saved-card";

        const question = document.createElement("h4");
        question.textContent = `${index + 1}. ${card.question}`;

        const answer = document.createElement("p");
        answer.textContent = `Answer: ${card.answer}`;

        const editButton = document.createElement("button");
        editButton.className = "action-btn edit-btn";
        editButton.textContent = "✏️ Edit";
        editButton.addEventListener("click", () => editCard(index));

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete-btn";
        deleteButton.textContent = "🗑 Delete";
        deleteButton.addEventListener("click", () => deleteCard(index));

        item.append(question, answer, editButton, deleteButton);
        cardList.appendChild(item);
    });
}

function editCard(index) {
    questionInput.value = cards[index].question;
    answerInput.value = cards[index].answer;
    editIndex.value = index;

    formTitle.textContent = "✏️ Edit Flashcard";
    saveBtn.textContent = "Save Changes";
    cancelBtn.hidden = false;

    document.getElementById("manage").scrollIntoView({
        behavior: "smooth"
    });
}

function deleteCard(index) {
    const confirmed = confirm("Are you sure you want to delete this flashcard?");

    if (!confirmed) return;

    cards.splice(index, 1);

    if (cards.length === 0) {
        currentIndex = 0;
    } else if (index < currentIndex) {
        currentIndex--;
    } else if (currentIndex >= cards.length) {
        currentIndex = cards.length - 1;
    }

    showingAnswer = false;
    saveCards();
    displayCard();
    renderCardList();
    resetForm();
}

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const question = questionInput.value.trim();
    const answer = answerInput.value.trim();

    if (!question || !answer) {
        alert("Please enter both a question and an answer.");
        return;
    }

    if (editIndex.value !== "") {
        const index = Number(editIndex.value);

        if (!Number.isInteger(index) || !cards[index]) return;

        cards[index] = { question, answer };
        currentIndex = index;

        alert("Flashcard updated successfully! ✨");
    } else {
        cards.push({ question, answer });
        currentIndex = cards.length - 1;

        alert("New flashcard added successfully! 🎉");
    }

    showingAnswer = false;
    saveCards();
    displayCard();
    renderCardList();
    resetForm();
});

cancelBtn.addEventListener("click", resetForm);
revealBtn.addEventListener("click", toggleAnswer);
flashcard.addEventListener("click", toggleAnswer);
nextBtn.addEventListener("click", nextCard);
previousBtn.addEventListener("click", previousCard);

displayCard();
renderCardList();
