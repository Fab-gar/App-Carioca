// --- Variables y Constantes Globales ---
const CARIOCA_ROUNDS = [
    { id: 1, figure: "2 Tríos", short: "2T" },
    { id: 2, figure: "1 Escalera y 1 Trío", short: "1E 1T" },
    { id: 3, figure: "2 Escaleras", short: "2E" },
    { id: 4, figure: "3 Tríos", short: "3T" },
    { id: 5, figure: "2 Tríos y 1 Escalera", short: "2T 1E" },
    { id: 6, figure: "2 Escaleras y 1 Trío", short: "2E 1T" },
    { id: 7, figure: "4 Tríos", short: "4T" },
    { id: 8, figure: "3 Escaleras", short: "3E" },
    { id: 9, figure: "Escalera Real (13 cartas)", short: "E.R." },
    { id: 10, figure: "Escalera de Color", short: "E. Color" },
    { id: 11, figure: "Escalera Sucia", short: "E. Sucia" },
    { id: 12, figure: "Escalera Limpia", short: "E. Limpia" },
];

let gameData = { players: [], scores: {} };

// --- Referencias a Elementos del DOM ---
const scoreboardHead = document.getElementById('scoreboard-head');
const scoreboardBody = document.getElementById('scoreboard-body');
const playerNameInput = document.getElementById('player-name-input');
const addPlayerBtn = document.getElementById('add-player-btn');
const newGameBtn = document.getElementById('new-game-btn');
const gameStatusEl = document.getElementById('game-status');
const noPlayersMessage = document.getElementById('no-players-message');
const setupModal = document.getElementById('setup-modal');
const mainContainer = document.getElementById('main-container');
const showBoardBtn = document.getElementById('show-board-btn');
const modalPlayerList = document.getElementById('modal-player-list');
const resetScoresBtn = document.getElementById('reset-scores-btn');
const resetTableBtn = document.getElementById('reset-table-btn');

// --- Lógica de la Aplicación (Versión Local) ---

/**
 * Guarda el estado del juego en el LocalStorage del navegador.
 */
function saveGameData() {
    localStorage.setItem('cariocaGameData', JSON.stringify(gameData));    
}

/**
 * Carga el estado del juego desde el LocalStorage.
 */
function loadGameData() {
    const savedData = localStorage.getItem('cariocaGameData');
    if (savedData) {
        gameData = JSON.parse(savedData);
        gameStatusEl.textContent = `Partida cargada (${gameData.players.length} jugadores)`;
    } else {
        gameStatusEl.textContent = 'Nueva partida lista para empezar.';
    }
    updateModalPlayerList();
    // No renderizamos el tablero principal todavía.
}

/**
 * Calcula los puntajes totales para cada jugador.
 * @returns {Object} Un objeto con el ID del jugador y su puntaje total.
 */
function calculateTotals() {
    const totals = {};
    gameData.players.forEach(player => {
        totals[player.id] = CARIOCA_ROUNDS.reduce((total, round) => {
            const score = gameData.scores[`r${round.id}_p${player.id}`];
            return total + (Number(score) || 0);
        }, 0);
    });
    return totals;
}

/**
 * Actualiza la lista de jugadores que se muestra dentro del modal.
 */
function updateModalPlayerList() {
    if (gameData.players.length === 0) {
        modalPlayerList.innerHTML = '<p class="text-gray-500">Aún no hay jugadores.</p>';
        showBoardBtn.disabled = true;
    } else {
        let playerListHtml = '<p class="text-gray-400 mb-2">Jugadores:</p><div class="flex flex-wrap justify-center gap-2">';
        gameData.players.forEach(player => {
            playerListHtml += `
                <span class="bg-gray-700 text-white px-3 py-1 rounded-full text-sm">
                    ${player.name}
                </span>
            `;
        });
        playerListHtml += '</div>';
        modalPlayerList.innerHTML = playerListHtml;
        showBoardBtn.disabled = false;
        gameStatusEl.textContent = `Partida cargada (${gameData.players.length} jugadores)`;
    }
}

/**
 * Renderiza (dibuja) la tabla de puntuaciones completa.
 */
function renderScoreboard() {
    const totals = calculateTotals();
    const players = gameData.players;

    // Oculta la tabla y muestra un mensaje si no hay jugadores
    if (players.length === 0) {
        noPlayersMessage.classList.remove('hidden');
        scoreboardHead.innerHTML = '';
        scoreboardBody.innerHTML = '';
        return;
    }
    noPlayersMessage.classList.add('hidden');

    // --- Renderizar Encabezado de la Tabla ---
    let headerHtml = `<tr class="bg-gray-700/70 border-b border-gray-600 sticky-header">`;
    headerHtml += `<th scope="col" class="px-3 py-3 w-1/4 sm:w-1/6 border-r border-gray-600 text-center">Ronda</th>`;
    headerHtml += `<th scope="col" class="px-3 py-3 w-2/3 sm:w-auto border-r border-gray-600 hidden sm:table-cell text-center">Figura</th>`;
    players.forEach(player => {
        headerHtml += `
            <th scope="col" class="px-3 py-3 border-r border-gray-600 text-center relative group">
                <span class="block max-w-[100px] overflow-hidden truncate whitespace-nowrap" title="${player.name}">${player.name}</span>
                <button onclick="removePlayer('${player.id}')" class="absolute top-1 right-1 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded-full hover:bg-red-900 leading-none" title="Eliminar jugador">
                    &times;
                </button>
            </th>
        `;
    });
    headerHtml += `</tr>`;
    scoreboardHead.innerHTML = headerHtml;

    // --- Renderizar Cuerpo de la Tabla (Rondas y Puntuaciones) ---
    let bodyHtml = '';
    // Detecta la primera ronda que no está completa para marcarla como activa
    let currentRoundId = -1;
    for (const round of CARIOCA_ROUNDS) {
        const isRoundComplete = players.every(p => gameData.scores[`r${round.id}_p${p.id}`] !== undefined && gameData.scores[`r${round.id}_p${p.id}`] !== '');
        if (!isRoundComplete) {
            currentRoundId = round.id;
            break;
        }
    }

    CARIOCA_ROUNDS.forEach(round => {
        const isCurrentRound = round.id === currentRoundId;
        bodyHtml += `<tr class="border-b border-gray-700 hover:bg-gray-800 transition duration-100 ${isCurrentRound ? 'active-round' : ''}">`;
        bodyHtml += `<td class="px-3 py-2 font-medium whitespace-nowrap border-r border-gray-700 text-center">${round.id}</td>`;
        bodyHtml += `<td class="px-3 py-2 border-r border-gray-700 hidden sm:table-cell text-gray-400">${round.figure}</td>`;

        players.forEach(player => {
            const scoreKey = `r${round.id}_p${player.id}`;
            const scoreValue = gameData.scores[scoreKey] || '';
            bodyHtml += `
                <td class="p-1 border-r border-gray-700 relative group/cell">
                    <input 
                        type="number" 
                        class="score-input"
                        data-round-id="${round.id}"
                        data-player-id="${player.id}"
                        value="${scoreValue}" 
                        onchange="handleScoreChange(this)"
                        ondblclick="applyCutBonus(${round.id}, '${player.id}')"
                        inputmode="numeric"
                        title="Doble clic para aplicar corte (-10)"
                    />
                    <button class="cut-button" title="Aplicar corte (-10 puntos)" onclick="applyCutBonus(${round.id}, '${player.id}')">✂️</button>
                </td>
            `;
        });
        bodyHtml += `</tr>`;
    });

    // --- Renderizar Fila de Totales ---
    bodyHtml += `<tr class="total-row sticky bottom-0 border-t-2 border-red-600">`;
    bodyHtml += `<td class="px-3 py-3 border-r border-gray-600 text-center text-red-400" colspan="2">TOTAL</td>`;
    players.forEach((player) => {
        bodyHtml += `
            <td id="total-p${player.id}" class="px-3 py-3 border-r border-gray-600 text-center text-red-300 text-lg">
                ${totals[player.id]}
            </td>
        `;
    });
    bodyHtml += `</tr>`;

    scoreboardBody.innerHTML = bodyHtml;
}

// --- Funciones de Interacción del Usuario ---

// Hacemos estas funciones globales para que puedan ser llamadas desde el HTML (onclick, oninput)
window.addPlayer = () => {
    const name = playerNameInput.value.trim();
    if (!name) {
        displayMessage("El nombre del jugador no puede estar vacío.", "Alerta");
        return;
    }
    const playerId = 'p' + Date.now() + Math.random().toString(36).substring(2, 9); // ID único simple
    gameData.players.push({ id: playerId, name: name });
    playerNameInput.value = '';
    saveGameData();
    updateModalPlayerList();
};

window.handleScoreChange = (inputElement) => {
    const { roundId, playerId } = inputElement.dataset;
    const scoreKey = `r${roundId}_p${playerId}`; // Corregido: construir la clave correctamente
    gameData.scores[scoreKey] = inputElement.value;

    // Guardar los datos sin redibujar toda la tabla
    saveGameData();

    // Recalcular y actualizar solo la fila de totales
    const totals = calculateTotals();
    gameData.players.forEach(player => {
        document.getElementById(`total-p${player.id}`).textContent = totals[player.id];
    });
};

window.removePlayer = (playerId) => {
    const player = gameData.players.find(p => p.id === playerId);
    displayMessage(
        `¿Seguro que quieres eliminar a "${player.name}"? Se borrarán todos sus puntos.`,
        "Confirmar Eliminación",
        () => {
            gameData.players = gameData.players.filter(p => p.id !== playerId);
            // Elimina las puntuaciones del jugador
            Object.keys(gameData.scores).forEach(key => {
                if (key.endsWith(`_p${playerId}`)) { // Corregido: usar playerId para eliminar puntajes específicos
                    delete gameData.scores[key];
                }
            });
            saveGameData();
            renderScoreboard(); // Redibujar todo al eliminar un jugador
        }
    );
};

/**
 * Borra todos los puntajes de la tabla, pero mantiene a los jugadores.
 */
window.resetScores = () => {
    displayMessage(
        "¿Estás seguro de que quieres borrar todos los puntajes para empezar de nuevo? Se mantendrán los jugadores actuales.",
        "Reiniciar Puntajes",
        () => {
            gameData.scores = {}; // Solo se borran los puntajes
            saveGameData();
            renderScoreboard(); // Vuelve a dibujar la tabla vacía
        }
    );
};

window.startNewGame = () => {
    displayMessage(
        "¿Estás seguro? Se borrarán todos los jugadores y puntajes de la partida actual.",
        "Borrar Partida",
        () => {
            gameData = { players: [], scores: {} };
            saveGameData();
            updateModalPlayerList();
        }
    );
};

/**
 * Aplica el bonus por corte (-10 puntos) a un jugador en una ronda específica.
 * @param {number} roundId El ID de la ronda.
 * @param {string} playerId El ID del jugador.
 */
window.applyCutBonus = (roundId, playerId) => {
    const scoreKey = `r${roundId}_p${playerId}`;
    gameData.scores[scoreKey] = -10;

    // Actualizamos el valor en el input directamente para que el usuario lo vea
    const inputElement = document.querySelector(`input[data-round-id='${roundId}'][data-player-id='${playerId}']`);
    if (inputElement) inputElement.value = -10;
    
    handleScoreChange(inputElement); // Usamos la misma lógica para guardar y actualizar totales
};

// --- Lógica del Modal de Notificaciones ---

// Hacemos esta función global para que pueda ser llamada desde otras funciones
window.displayMessage = (message, title, onConfirm = null) => {
    const modal = document.getElementById('custom-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalMessage = document.getElementById('modal-message');
    const confirmBtn = document.getElementById('modal-confirm');
    const cancelBtn = document.getElementById('modal-cancel');

    modalTitle.textContent = title;
    modalMessage.textContent = message;

    if (onConfirm) {
        cancelBtn.classList.remove('hidden');
        confirmBtn.textContent = 'Confirmar';
    } else {
        cancelBtn.classList.add('hidden');
        confirmBtn.textContent = 'Cerrar';
    }

    const closeModal = () => {
        modal.classList.add('opacity-0', 'scale-95');
        setTimeout(() => modal.classList.add('hidden'), 300);
    };

    confirmBtn.onclick = () => {
        closeModal();
        if (onConfirm) onConfirm();
    };
    cancelBtn.onclick = closeModal;

    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.remove('opacity-0', 'scale-95'), 10);
};

// --- Event Listeners ---
addPlayerBtn.addEventListener('click', window.addPlayer);
newGameBtn.addEventListener('click', window.startNewGame);
playerNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') window.addPlayer();
});
showBoardBtn.addEventListener('click', () => {
    if (gameData.players.length > 0) {
        setupModal.classList.add('hidden'); // Ocultar modal
        mainContainer.classList.remove('hidden'); // Mostrar tablero
        renderScoreboard(); // Dibujar el tablero
    }
});
resetScoresBtn.addEventListener('click', window.resetScores);
resetTableBtn.addEventListener('click', () => {
    mainContainer.classList.add('hidden'); // Ocultar tablero
    setupModal.classList.remove('hidden'); // Mostrar modal de configuración
});

// Cargar los datos del juego cuando la página se carga por primera vez
document.addEventListener('DOMContentLoaded', loadGameData);