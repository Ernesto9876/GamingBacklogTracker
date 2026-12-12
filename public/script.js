let allGames = [];

let statusChart;
let hoursChart;
let genreChart;

Chart.defaults.color = "#ffffff";
Chart.defaults.borderColor = "#374151";

async function loadGames() {
    try {
        const response = await fetch("/api/games");

        if (!response.ok) {
            throw new Error("Could not load games");
        }

        allGames = await response.json();

        applyFilters();
        updateStatistics(allGames);
        updateCharts(allGames);

    } catch (error) {
        console.error(error);
        document.getElementById("gameList").textContent =
            "Error loading games.";
    }
}

function displayGames(games) {
    const gameList = document.getElementById("gameList");

    gameList.replaceChildren();

    if (games.length === 0) {
    gameList.textContent = "No games found.";
    return;
}

    games.forEach(game => {
        const column = document.createElement("div");
        column.className = "col-md-6 col-lg-4";

        const card = document.createElement("div");
        card.className = "game-card";

        if (game.imageUrl) {

    const image = document.createElement("img");

    image.src = game.imageUrl;
    image.alt = game.title + " cover";
    image.className = "game-cover";
    image.loading = "lazy";

    image.addEventListener("error", () => {
        image.remove();
    });

    card.appendChild(image);
}

        const title = document.createElement("h3");
        title.textContent = game.title;
        card.appendChild(title);

        const details = [
            ["Genre", game.genre],
            ["Platform", game.platform],
            ["Developer", game.developer],
            ["Release Year", game.releaseYear],
            ["Status", game.progress.status],
            ["Hours Played", game.progress.hoursPlayed],
            ["Estimated Hours", game.progress.estimatedHours],
            ["Rating", game.review.rating + "/10"],
            ["Notes", game.review.notes]
        ];

        details.forEach(([label, value]) => {
            const paragraph = document.createElement("p");
            paragraph.textContent = label + ": " + value;

            if (label === "Status") {
                paragraph.className = "status-" + value;
            }

            card.appendChild(paragraph);
        });

        const actions = document.createElement("div");
actions.className = "game-actions";

const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.className = "btn btn-primary";
editButton.addEventListener("click", () => editGame(game));

const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "btn btn-danger";
deleteButton.addEventListener("click", () => deleteGame(game._id));

actions.appendChild(editButton);
actions.appendChild(deleteButton);

card.appendChild(actions);

        column.appendChild(card);
        gameList.appendChild(column);
    });
}

function updateStatistics(games) {
    document.getElementById("totalGames").textContent =
        games.length;

    document.getElementById("completedGames").textContent =
        games.filter(game => game.progress.status === "Completed").length;

    document.getElementById("playingGames").textContent =
        games.filter(game => game.progress.status === "Playing").length;

    document.getElementById("backlogGames").textContent =
        games.filter(game => game.progress.status === "Backlog").length;
}

loadGames();
document.getElementById("releaseYear").max =
    new Date().getFullYear();

document.getElementById("gameForm").addEventListener("submit", async (event) => {

    event.preventDefault();

    const id = document.getElementById("gameId").value;

    const game = {
        title: document.getElementById("title").value.trim(),
        genre: document.getElementById("genre").value.trim(),
        platform: document.getElementById("platform").value.trim(),
        developer: document.getElementById("developer").value.trim(),
        releaseYear: Number(document.getElementById("releaseYear").value),

        progress: {
            status: document.getElementById("status").value,
            hoursPlayed: Number(document.getElementById("hoursPlayed").value),
            estimatedHours: Number(document.getElementById("estimatedHours").value)
        },

        review: {
            rating: Number(document.getElementById("rating").value),
            notes: document.getElementById("notes").value
        },

        imageUrl: document.getElementById("imageUrl").value
    };

    const url = id ? "/api/games/" + id : "/api/games";
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(game)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        resetForm();
        await loadGames();

        alert(id ? "Game updated successfully!" : "Game added successfully!");

    } catch (error) {
        alert(error.message);
    }
});

function resetForm() {
    document.getElementById("gameForm").reset();
    document.getElementById("gameId").value = "";
    document.getElementById("formTitle").textContent = "Add New Game";
    document.getElementById("submitButton").textContent = "Add Game";
}

document.getElementById("cancelButton").addEventListener("click", resetForm);
function editGame(game) {

    document.getElementById("gameId").value = game._id;
    document.getElementById("title").value = game.title;
    document.getElementById("genre").value = game.genre;
    document.getElementById("platform").value = game.platform;
    document.getElementById("developer").value = game.developer;
    document.getElementById("releaseYear").value = game.releaseYear;

    document.getElementById("status").value = game.progress.status;
    document.getElementById("hoursPlayed").value = game.progress.hoursPlayed;
    document.getElementById("estimatedHours").value = game.progress.estimatedHours;

    document.getElementById("rating").value = game.review.rating;
    document.getElementById("notes").value = game.review.notes;
    document.getElementById("imageUrl").value = game.imageUrl;

    document.getElementById("formTitle").textContent = "Edit Game";
    document.getElementById("submitButton").textContent = "Update Game";

    document.getElementById("gameForm").scrollIntoView({
        behavior: "smooth"
    });
}
async function deleteGame(id) {

    if (!confirm("Are you sure you want to delete this game?")) {
        return;
    }

    try {
        const response = await fetch("/api/games/" + id, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        if (document.getElementById("gameId").value === id) {
            resetForm();
        }

        await loadGames();

    } catch (error) {
        alert(error.message);
    }
}
function applyFilters() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const status = document.getElementById("statusFilter").value;
    const sort = document.getElementById("sortFilter").value;

    let filteredGames = allGames.filter(game => {

        const matchesSearch =
            game.title.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || game.progress.status === status;

        return matchesSearch && matchesStatus;
    });

    switch (sort) {

        case "title":
            filteredGames.sort((a, b) =>
                a.title.localeCompare(b.title));
            break;

        case "rating":
            filteredGames.sort((a, b) =>
                b.review.rating - a.review.rating);
            break;

        case "hours":
            filteredGames.sort((a, b) =>
                b.progress.hoursPlayed - a.progress.hoursPlayed);
            break;

        case "year":
            filteredGames.sort((a, b) =>
                b.releaseYear - a.releaseYear);
            break;

        case "estimated":
            filteredGames.sort((a, b) =>
                a.progress.estimatedHours - b.progress.estimatedHours);
            break;
    }

    displayGames(filteredGames);
}

document.getElementById("searchInput")
    .addEventListener("input", applyFilters);

document.getElementById("statusFilter")
    .addEventListener("change", applyFilters);

document.getElementById("sortFilter")
    .addEventListener("change", applyFilters);function applyFilters() {

    const search = document.getElementById("searchInput")
        .value.toLowerCase().trim();

    const status = document.getElementById("statusFilter").value;
    const sort = document.getElementById("sortFilter").value;

    let filteredGames = allGames.filter(game => {

        const matchesSearch =
            game.title.toLowerCase().includes(search);

        const matchesStatus =
            status === "All" || game.progress.status === status;

        return matchesSearch && matchesStatus;
    });

    switch (sort) {

        case "title":
            filteredGames.sort((a, b) =>
                a.title.localeCompare(b.title));
            break;

        case "rating":
            filteredGames.sort((a, b) =>
                b.review.rating - a.review.rating);
            break;

        case "hours":
            filteredGames.sort((a, b) =>
                b.progress.hoursPlayed - a.progress.hoursPlayed);
            break;

        case "year":
            filteredGames.sort((a, b) =>
                b.releaseYear - a.releaseYear);
            break;

        case "estimated":
            filteredGames.sort((a, b) =>
                a.progress.estimatedHours - b.progress.estimatedHours);
            break;
    }

    displayGames(filteredGames);
}

document.getElementById("searchInput")
    .addEventListener("input", applyFilters);

document.getElementById("statusFilter")
    .addEventListener("change", applyFilters);

document.getElementById("sortFilter")
    .addEventListener("change", applyFilters);

function updateCharts(games) {

    // Remove previous charts
    if (statusChart) statusChart.destroy();
    if (hoursChart) hoursChart.destroy();
    if (genreChart) genreChart.destroy();

    // Games by status
    const statuses = ["Completed", "Playing", "Backlog", "Dropped"];

    const statusCounts = statuses.map(status =>
        games.filter(game => game.progress.status === status).length
    );

    statusChart = new Chart(document.getElementById("statusChart"), {
        type: "doughnut",
        data: {
            labels: statuses,
            datasets: [{
                data: statusCounts,
                backgroundColor: [
                    "#4ade80",
                    "#60a5fa",
                    "#fbbf24",
                    "#f87171"
                ],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false
        }
    });

    // Hours played by game
    hoursChart = new Chart(document.getElementById("hoursChart"), {
        type: "bar",
        data: {
            labels: games.map(game => game.title),
            datasets: [{
                label: "Hours Played",
                data: games.map(game => game.progress.hoursPlayed),
                backgroundColor: "#8b5cf6",
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Games by genre
    const genres = {};

    games.forEach(game => {
        genres[game.genre] = (genres[game.genre] || 0) + 1;
    });

    genreChart = new Chart(document.getElementById("genreChart"), {
        type: "bar",
        data: {
            labels: Object.keys(genres),
            datasets: [{
                label: "Number of Games",
                data: Object.values(genres),
                backgroundColor: "#60a5fa",
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}