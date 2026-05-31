const moodData = {
    "😭": {
        question: "What made you feel very sad today?",
        quote: "Even the darkest nights eventually end."
    },
    "😔": {
        question: "What made you feel sad today?",
        quote: "The storm won't last forever."
    },
    "😐": {
        question: "How was your day today?",
        quote: "Every day doesn't need to be extraordinary."
    },
    "😊": {
        question: "What made you smile today?",
        quote: "Small victories still count."
    },
    "🤩": {
        question: "What made today amazing?",
        quote: "Keep flying higher."
    }
};

let selectedMood = "";
let chart = null;

const moodButtons = document.querySelectorAll(".mood");
const question = document.getElementById("question");
const quote = document.getElementById("quote");
const saveBtn = document.getElementById("saveBtn");
const historyContainer = document.getElementById("history");

const diaryInput = document.getElementById("diaryText");

diaryInput.value = localStorage.getItem("draft") || "";

diaryInput.addEventListener("input", () => {
    localStorage.setItem("draft", diaryInput.value);
});

moodButtons.forEach(button => {
    button.addEventListener("click", () => {
        moodButtons.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        selectedMood = button.dataset.mood;

        question.textContent =
            moodData[selectedMood].question;

        quote.textContent =
            `"${moodData[selectedMood].quote}"`;
    });
});

saveBtn.addEventListener("click", saveEntry);

function saveEntry() {

    const diaryText =
        document.getElementById("diaryText")
        .value
        .trim();

    const song =
        document.getElementById("song")
        .value
        .trim();

    const artist =
        document.getElementById("artist")
        .value
        .trim();

    if (!selectedMood) {
        alert("Please select a mood first.");
        return;
    }

    if (!diaryText) {
        alert("Write something about your day.");
        return;
    }

    const entries = getEntries();

    entries.unshift({
        id: Date.now(),
        mood: selectedMood,
        song,
        artist,
        text: diaryText,
        createdAt: new Date().toISOString()
    });

    localStorage.setItem(
        "theJourneyEntries",
        JSON.stringify(entries)
    );

    localStorage.removeItem("draft");

    resetForm();

    renderEntries();
    renderChart();
}

function getEntries() {
    return JSON.parse(
        localStorage.getItem("theJourneyEntries")
    ) || [];
}

function resetForm() {

    document.getElementById("song").value = "";
    document.getElementById("artist").value = "";
    document.getElementById("diaryText").value = "";

    selectedMood = "";

    moodButtons.forEach(button =>
        button.classList.remove("active")
    );

    question.textContent =
        "Select a mood to begin.";

    quote.textContent = "";
}

function renderEntries() {

    const entries = getEntries();

    historyContainer.innerHTML = "";

    if (entries.length === 0) {

        historyContainer.innerHTML = `
            <p style="color:#a1a1aa;">
                Your journey starts here.
            </p>
        `;

        return;
    }

    entries.forEach(entry => {

        const card =
            document.createElement("article");

        card.className = "entry";

        card.innerHTML = `
            <div class="entry-header">
                <span class="entry-mood">
                    ${entry.mood}
                </span>

                <span class="entry-date">
                    ${formatDate(entry.createdAt)}
                </span>
            </div>

            ${
                entry.song
                ? `
                <div class="entry-song">
                    🎵 ${entry.song}
                    ${entry.artist ? ` — ${entry.artist}` : ""}
                </div>
                `
                : ""
            }

            <div class="entry-text">
                ${entry.text}
            </div>

            <div class="entry-actions">

                <button
                    class="edit-btn"
                    onclick="editEntry(${entry.id})"
                >
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteEntry(${entry.id})"
                >
                    Delete
                </button>

            </div>
        `;

        historyContainer.appendChild(card);
    });
}

function editEntry(id) {

    const entries = getEntries();

    const index = entries.findIndex(
        entry => entry.id === id
    );

    if (index === -1) return;

    const updatedText = prompt(
        "Edit your entry",
        entries[index].text
    );

    if (
        updatedText === null ||
        updatedText.trim() === ""
    ) {
        return;
    }

    entries[index].text =
        updatedText.trim();

    localStorage.setItem(
        "theJourneyEntries",
        JSON.stringify(entries)
    );

    renderEntries();
}

function deleteEntry(id) {

    const confirmed = confirm(
        "Delete this entry?"
    );

    if (!confirmed) return;

    const updatedEntries =
        getEntries().filter(
            entry => entry.id !== id
        );

    localStorage.setItem(
        "theJourneyEntries",
        JSON.stringify(updatedEntries)
    );

    renderEntries();
    renderChart();
}

function formatDate(dateString) {

    return new Date(dateString)
        .toLocaleDateString(
            "en-US",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
}

function moodValue(mood) {

    switch (mood) {

        case "😭":
            return 1;

        case "😔":
            return 2;

        case "😐":
            return 3;

        case "😊":
            return 4;

        case "🤩":
            return 5;

        default:
            return 0;
    }
}

function renderChart() {

    const entries =
        getEntries()
        .slice(0, 7)
        .reverse();

    const labels =
        entries.map((_, index) =>
            `Day ${index + 1}`
        );

    const values =
        entries.map(entry =>
            moodValue(entry.mood)
        );

    const canvas =
        document.getElementById("moodChart");

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(canvas, {

        type: "line",

        data: {

            labels,

            datasets: [{
                data: values,
                borderColor: "#dc2626",
                backgroundColor:
                    "rgba(220,38,38,0.12)",
                fill: true,
                tension: 0.4
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: false
                }
            },

            scales: {

                y: {

                    min: 1,

                    max: 5,

                    ticks: {

                        callback(value) {

                            const moods = {
                                1: "😭",
                                2: "😔",
                                3: "😐",
                                4: "😊",
                                5: "🤩"
                            };

                            return moods[value];
                        }
                    }
                }
            }
        }
    });
}

renderEntries();
renderChart();