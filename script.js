const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const gridSize = 13;
const cellSize = 35;
const gridWidth = gridSize * cellSize;
const gridHeight = gridSize * cellSize;

const startX = (canvas.width - gridWidth) / 2;
const startY = (canvas.height - gridHeight) / 2;

const gridLineColor = '#000';

const pieceSymbols = {
    rook: '♜',
    bishop: '♝',
    knight: '♞',
    king: '♚' // King symbol only for the end square display
};

const startSquare = [1, 1];
const endSquare = [gridSize - 2, gridSize - 2];

const cells = Array.from({ length: gridSize }, () => Array(gridSize).fill(null));

function getCell(row, col) {
    if (row < 0 || row >= gridSize || col < 0 || col >= gridSize) return null;
    return cells[row][col];
}

function getPiece(row, col) {
    const cell = getCell(row, col);
    if (!cell || cell.type !== 'piece') return null;
    return cell.piece;
}

function setPiece(row, col, piece) {
    if (row < 0 || col < 0 || row >= gridSize || col >= gridSize) return false;
    const cell = getCell(row, col);
    if (cell && cell.type === 'obstacle') return false;

    if (row === endSquare[0] && col === endSquare[1]) {
        if (piece === null || piece === 'king') {
            cells[row][col] = piece === null ? null : { type: 'piece', piece };
            return true;
        }
        return false;
    }

    if (row === startSquare[0] && col === startSquare[1]) {
        // Force knight at start square only, ignore other pieces or removal except knight
        if (piece === 'knight' || piece === null) {
            cells[row][col] = piece === null ? null : { type: 'piece', piece };
            // Never allow removing forced knight, so disallow null as well here
            return piece === 'knight';
        }
        return false;
    }

    if (piece === 'king') return false;

    cells[row][col] = piece === null ? null : { type: 'piece', piece };
    return true;
}

function setObstacle(row, col, place) {
    if (row < 0 || col < 0 || row >= gridSize || col >= gridSize) return false;
    if ((row === startSquare[0] && col === startSquare[1]) || (row === endSquare[0] && col === endSquare[1])) return false;

    const cell = getCell(row, col);
    if (cell && cell.type === 'piece') return false;

    if (place) {
        cells[row][col] = { type: 'obstacle' };
    } else {
        cells[row][col] = null;
    }
    return true;
}

function getSelectedPiece() {
    const radios = document.getElementsByName('piece');
    for (const radio of radios) {
        if (radio.checked) return radio.value;
    }
    return 'rook';
}

function isOnBoard(row, col) {
    return row >= 0 && row < gridSize && col >= 0 && col < gridSize;
}

function attackedSquares(row, col, piece, grid) {
    if (!piece) return [];
    const attacked = [];

    function getCellLocal(r, c) {
        if (r < 0 || r >= gridSize || c < 0 || c >= gridSize) return null;
        return grid[r][c];
    }

    switch (piece) {
        case 'rook':
            for (let r = row - 1; r >= 0; r--) {
                const cell = getCellLocal(r, col);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([r, col]);
                if (cell && cell.type === 'piece') break;
            }
            for (let r = row + 1; r < gridSize; r++) {
                const cell = getCellLocal(r, col);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([r, col]);
                if (cell && cell.type === 'piece') break;
            }
            for (let c = col - 1; c >= 0; c--) {
                const cell = getCellLocal(row, c);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row, c]);
                if (cell && cell.type === 'piece') break;
            }
            for (let c = col + 1; c < gridSize; c++) {
                const cell = getCellLocal(row, c);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row, c]);
                if (cell && cell.type === 'piece') break;
            }
            break;

        case 'bishop':
            for (let i = 1; isOnBoard(row - i, col - i); i++) {
                const cell = getCellLocal(row - i, col - i);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row - i, col - i]);
                if (cell && cell.type === 'piece') break;
            }
            for (let i = 1; isOnBoard(row - i, col + i); i++) {
                const cell = getCellLocal(row - i, col + i);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row - i, col + i]);
                if (cell && cell.type === 'piece') break;
            }
            for (let i = 1; isOnBoard(row + i, col - i); i++) {
                const cell = getCellLocal(row + i, col - i);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row + i, col - i]);
                if (cell && cell.type === 'piece') break;
            }
            for (let i = 1; isOnBoard(row + i, col + i); i++) {
                const cell = getCellLocal(row + i, col + i);
                if (cell && cell.type === 'obstacle') break;
                attacked.push([row + i, col + i]);
                if (cell && cell.type === 'piece') break;
            }
            break;

        case 'knight':
            const knightMoves = [
                [-2, -1], [-2, 1], [-1, -2], [-1, 2],
                [1, -2], [1, 2], [2, -1], [2, 1]
            ];
            for (const [dr, dc] of knightMoves) {
                const r = row + dr, c = col + dc;
                if (isOnBoard(r, c)) attacked.push([r, c]);
            }
            break;
    }
    return attacked;
}

function drawAttackArrow(r1, c1, r2, c2) {
    const x1 = startX + c1 * cellSize + cellSize / 2;
    const y1 = startY + r1 * cellSize + cellSize / 2;
    const x2 = startX + c2 * cellSize + cellSize / 2;
    const y2 = startY + r2 * cellSize + cellSize / 2;

    const headLength = 10;
    const angle = Math.atan2(y2 - y1, x2 - x1);

    ctx.save();
    ctx.strokeStyle = 'blue';
    ctx.fillStyle = 'blue';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(
        x2 - headLength * Math.cos(angle - Math.PI / 6),
        y2 - headLength * Math.sin(angle - Math.PI / 6)
    );
    ctx.lineTo(
        x2 - headLength * Math.cos(angle + Math.PI / 6),
        y2 - headLength * Math.sin(angle + Math.PI / 6)
    );
    ctx.closePath();
    ctx.fill();

    ctx.restore();
}

function hasAttackChain(row, col, grid, visited = new Set()) {
    if (row === endSquare[0] && col === endSquare[1]) return true;
    const key = `${row},${col}`;
    if (visited.has(key)) return false;
    visited.add(key);

    const piece = getPieceFromGrid(grid, row, col);
    if (!piece) return false;

    for (const [r, c] of attackedSquares(row, col, piece, grid)) {
        if (getPieceFromGrid(grid, r, c) && !visited.has(`${r},${c}`)) {
            if (hasAttackChain(r, c, grid, visited)) return true;
        }
    }
    return false;
}

function getPieceFromGrid(grid, row, col) {
    if (row < 0 || col < 0 || row >= gridSize || col >= gridSize) return null;
    const cell = grid[row][col];
    if (!cell || cell.type !== 'piece') return null;
    return cell.piece;
}

function cloneGrid(grid) {
    return grid.map(row => row.map(cell => (cell ? { ...cell } : null)));
}

const possiblePieces = ['rook', 'bishop', 'knight'];

function getValidPositions(grid) {
    const positions = [];
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            if (r === endSquare[0] && c === endSquare[1]) continue; // end square fixed king
            const cell = grid[r][c];
            if (!cell) positions.push([r, c]);
        }
    }
    return positions;
}

function getScore(grid) {
    let count = 0;
    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = grid[r][c];
            if (cell && cell.type === 'piece') count++;
        }
    }
    return count;
}

function drawGrid() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = cells[r][c];
            if (cell && cell.type === 'obstacle') {
                ctx.fillStyle = '#aaddff'; // light blue
            } else {
                ctx.fillStyle = '#b9fbc0'; // light green
            }
            ctx.fillRect(startX + c * cellSize, startY + r * cellSize, cellSize, cellSize);

            ctx.strokeStyle = gridLineColor;
            ctx.lineWidth = 1;
            ctx.setLineDash([]);
            ctx.strokeRect(startX + c * cellSize, startY + r * cellSize, cellSize, cellSize);
        }
    }

    ctx.strokeStyle = '#44aa00';
    ctx.lineWidth = 3;
    ctx.strokeRect(
        startX + startSquare[1] * cellSize + 1.5,
        startY + startSquare[0] * cellSize + 1.5,
        cellSize - 3,
        cellSize - 3
    );

    ctx.strokeStyle = '#aa4444';
    ctx.lineWidth = 3;
    ctx.strokeRect(
        startX + endSquare[1] * cellSize + 1.5,
        startY + endSquare[0] * cellSize + 1.5,
        cellSize - 3,
        cellSize - 3
    );

    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const piece = getPiece(r, c);
            if (!piece) continue;
            for (const [ar, ac] of attackedSquares(r, c, piece, cells)) {
                if (getPiece(ar, ac)) drawAttackArrow(r, c, ar, ac);
            }
        }
    }

    ctx.fillStyle = 'black';
    ctx.font = `${cellSize * 0.8}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < gridSize; r++) {
        for (let c = 0; c < gridSize; c++) {
            const cell = cells[r][c];
            if (!cell) continue;
            if (cell.type === 'piece') {
                const piece = cell.piece;
                const symbol = piece === 'king'
                    ? (r === endSquare[0] && c === endSquare[1] ? pieceSymbols.king : '')
                    : pieceSymbols[piece];
                if (symbol) {
                    ctx.fillText(
                        symbol,
                        startX + c * cellSize + cellSize / 2,
                        startY + r * cellSize + cellSize / 2
                    );
                }
            }
        }
    }

    ctx.fillStyle = 'black';
    ctx.font = '20px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`Score: ${getScore(cells)}`, 10, 10);

    const startPiece = getPiece(...startSquare);
    const endPiece = getPiece(...endSquare);
    if (startPiece === 'knight' && endPiece === 'king' && hasAttackChain(...startSquare, cells)) {
        ctx.fillStyle = 'green';
        ctx.font = '40px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText('You Win', canvas.width / 2, 10);
    }
}

canvas.addEventListener('click', e => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    if (mouseX < startX || mouseX >= startX + gridWidth || mouseY < startY || mouseY >= startY + gridHeight) return;

    const col = Math.floor((mouseX - startX) / cellSize);
    const row = Math.floor((mouseY - startY) / cellSize);

    // Prevent changing start square piece except as forced knight
    if (row === startSquare[0] && col === startSquare[1]) return;

    const selected = getSelectedPiece();
    const cell = getCell(row, col);

    if (selected === 'obstacle') {
        if ((row === startSquare[0] && col === startSquare[1]) || (row === endSquare[0] && col === endSquare[1])) return;
        if (cell && cell.type === 'piece') return;
        if (cell && cell.type === 'obstacle') {
            setObstacle(row, col, false);
        } else {
            setObstacle(row, col, true);
        }
        drawGrid();
        return;
    }

    if (cell && cell.type === 'obstacle') return;

    const currentPiece = getPiece(row, col);

    if (row === endSquare[0] && col === endSquare[1]) {
        if (currentPiece === 'king' && selected === 'king') {
            setPiece(row, col, null);
        } else if (selected === 'king') {
            setPiece(row, col, 'king');
        }
        drawGrid();
        return;
    }

    if (currentPiece === selected) {
        setPiece(row, col, null);
    } else {
        setPiece(row, col, selected);
    }
    drawGrid();
});

// Force knight on start square initially
setPiece(startSquare[0], startSquare[1], 'knight');
// Place king on end square
setPiece(endSquare[0], endSquare[1], 'king');
drawGrid();
