import fs from 'fs/promises';
import chalk from 'chalk';
import readline from 'readline';

// game state
let gameState = {
    board: [],
    currentPlayer: 'white',
    gameOver: false,
    whiteKingSide : true,
    whiteQueenSide : true,
    blackKingSide : true,
    blackQueenSide : true,
    enPassantTarget : null
};

// board
const initialBoard = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  ['.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.'],
  ['.', '.', '.', '.', '.', '.', '.', '.'],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R']
];

async function saveGame() {
    try {
        await fs.writeFile('gameInfo.json',JSON.stringify(gameState, null, 2))
    } catch (err) {
        console.error('Error saving game:', err);
    }
}

async function newGame(initialBoard) {
   gameState = {
    board: initialBoard.map(row => [...row]),
    currentPlayer: 'white',
    gameOver: false,
    whiteKingSide : true,
    whiteQueenSide : true,
    blackKingSide : true,
    blackQueenSide : true,
    enPassantTarget : null
   }
   await saveGame();
}

async function loadGame() {
  try {
    const data = await fs.readFile('gameInfo.json', 'utf8');
    gameState = JSON.parse(data);
  } catch (err) {
    await newGame(initialBoard);
  }
}

const pieceSymbols = {
    'r': '♜',
    'n': '♞',
    'b': '♝',
    'q': '♛',
    'k': '♚',
    'p': '♟',
    'R': '♖',
    'N': '♘',
    'B': '♗',
    'Q': '♕',
    'K': '♔',
    'P': '♙',
    '.': ' '
};

function displayBoard() {
    console.log(chalk.blue.bold('   a   b   c   d   e   f   g   h'));
    console.log(chalk.blue.bold(' +---+---+---+---+---+---+---+---+'));
    
    for (let row = 0; row < 8; row++) {
        let line = chalk.blue.bold(`${8 - row}|`);
        for (let col = 0; col < 8; col++) {
            const piece = gameState.board[row][col];
            const symbol = pieceSymbols[piece];
            line += ` ${symbol} |`;
        }
        const lightSquare = (row + 1) % 2 === 0;
        const background = lightSquare ? chalk.bgWhite : chalk.bgGray;
        
        line += background(pieceSymbols['.']);
        console.log(line);
        console.log(chalk.blue.bold(' +---+---+---+---+---+---+---+---+'));
    }
    console.log(chalk.blue.bold('   a   b   c   d   e   f   g   h'));
    console.log();
}

//coordinate conversion e2 => [6,5]
function squareToCoords(square) {
    if (!/^[a-h][1-8]$/i.test(square)){
        throw new Error(`Invalid chess square: ${square}`);
    };
    const file = square[0].toLowerCase();
    const rank = parseInt(square[1]);
    const col = file.charCodeAt(0) - 97;
    const row = 8 - rank;
    return [row,col];
};

//piece color
function getPieceColor(piece) {
    if (!piece || piece === '.') return null;
    return piece === piece.toUpperCase() ? 'white' : 'black';
}

//main
async function main() {
    await loadGame();
    const args = process.argv.slice(2);
    try {
        if (args.length === 2) {
            if (gameState.gameOver) {
                console.log(chalk.red('Game is already over. Run `newGame` to start again.'));
                return;
            }

        const from = squareToCoords(args[0])
        const to = squareToCoords(args[1]);
        const movingColor = gameState.currentPlayer
        
        validateBasicMove(from,to)
        
        if(
            !validatePieceMovement(gameState.board[from[0]][from[1]],from,to)){
                console.log('Invalid piece movement.')
                return false;
        }

        if (!makeMove(from, to)) {
            console.log('Your King is in check condition!');
            return false;
        }

        commitMove(from,to);
            
        if (gameState.board[to[0]][to[1]] === 'P' && to[0] === 0) {
            await promotePawn(to,'white');
        }
        if (gameState.board[to[0]][to[1]] === 'p' && to[0] === 7) {
            await promotePawn(to,'black');
        }

        const nextPlayer = switchPlayer();

        if (isKingInCheck(nextPlayer) && !hasLegalMove(nextPlayer)){
            gameState.gameOver = true;
            displayBoard();
            console.log(`Checkmate, ${movingColor} wins!`)
            await saveGame();
            return;
        } else if (!isKingInCheck(nextPlayer) && !hasLegalMove(nextPlayer)){
            gameState.gameOver = true;
            displayBoard();
            console.log(`Stalemate!`)
            await saveGame();
            return;
        }

        await saveGame();
        console.log(chalk.yellow(`Moving from ${args[0]} to ${args[1]}`));
    } else if (args.length === 1) {
        switch(args[0]){
            case "newGame":
                await newGame(initialBoard);
                break;
            default:
                console.log('command do not exist. Please try another')
                return;
        }
    } else {
        console.log(chalk.red(`Please ${gameState.currentPlayer} provide a move in the format: <from> <to>`));
    }
    displayBoard();
    console.log(chalk.cyan(
        `Current player: ${gameState.currentPlayer === 'white' ? chalk.white('White') : chalk.black('Black')}`
    ));
    } catch (err) {
        console.error('error validate basic Move', err);
    }
}

function switchPlayer() {
    return gameState.currentPlayer = gameState.currentPlayer === 'white' ? 'black' : 'white';
}

function validateBasicMove(from, to){
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const piece = gameState.board[fromRow][fromCol];
    const targetPiece = gameState.board[toRow][toCol];

    //ensure source contains a piece
    if (piece === '.'){
        throw new Error(chalk.yellow('You have to move a piece!'));
    }
    // ensure piece belongs to the currentPlayer
    if (getPieceColor(piece) !== gameState.currentPlayer) {
        throw new Error(chalk.yellow('You cannot move your opponent\' piece!'));
    }
    // prevent capturing your own piece
    if (getPieceColor(targetPiece) === gameState.currentPlayer){
        throw new Error(chalk.yellow('You cannot attack your own piece!'));
    }
    // prevent moving to the same place
    if(from[0] === to[0] && from[1] === to[1]) {
        throw new Error(chalk.yellow('You didn\'t move anything bro!'))
    }

    return true;
}

function validatePieceMovement(piece,from,to) {
    //identify piece type
    const pieceType = piece.toLowerCase();

    // calculate the movement difference
    const rowDifference = to[0] - from[0];
    const colDifference = to[1] - from[1];

    // Apply movement rules based on piece type.
    switch(pieceType){
        case 'r':
            if(rowDifference !== 0 && colDifference !== 0){
                return false;
            }
            if (!isPathClear(from,to)){return false}
            if(rowDifference === 0){
                return true;
            } else if(colDifference === 0){
                return true;
            }

        case 'n':
            if (Math.abs(rowDifference) === 2 && Math.abs(colDifference) === 1){
                return true;
            } else if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 2){
                return true;
            } else {
                return false;
            }

        case 'b':
            if (Math.abs(rowDifference) === Math.abs(colDifference) && colDifference !== 0){
                if (!isPathClear(from,to)){return false}
                return true;
            } return false

        case 'q':
            if(rowDifference === 0 || colDifference === 0){
                if (!isPathClear(from,to)){return false}
                return true;
            } else if(Math.abs(rowDifference) === Math.abs(colDifference) && colDifference !== 0){
                if (!isPathClear(from,to)){return false}
                return true;
            } return false;

        case 'k':
            if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 0) {
                return true;
            } else if(Math.abs(rowDifference) === 0 && Math.abs(colDifference) === 1){
                return true;
            } else if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 1){
                return true;
            } 
            return validateCastling(piece,from,to);

        case 'p':
            const destination = gameState.board[to[0]][to[1]]
            
            if (rowDifference === 0 && colDifference !== 0) {
                return false
            }
            if(gameState.currentPlayer === 'white'){
                // attack
                if (rowDifference === -1 && 
                    getPieceColor(destination) === 'black' &&
                    (colDifference === 1 || colDifference === -1)){
                        return true
                    }
                    if (isEnPassantMove(piece,from,to)) {
                        return true;
                    }
                    if(getPieceColor(destination) === 'black') {return false};
                    // initialMove in row 6, rowDifference either -1 or -2 
                    if (from[0] === 6 && colDifference === 0 && 
                        rowDifference === -2 &&
                        gameState.board[from[0]-1][from[1]] === '.'
                    ) {
                        return true;
                    } else if (rowDifference === -1 && colDifference === 0){
                        return true;
                    } else {
                        return false;
                    }
                } else {
                    // attack
                    if (rowDifference === 1 &&
                    getPieceColor(destination) === 'white' &&
                    (colDifference === 1 || colDifference === -1)){
                        return true
                    }
                    if (isEnPassantMove(piece,from,to)) {
                        return true;
                    }
                    if(getPieceColor(destination) === 'white') {return false};
                    // initialMove in row 1, rowDifference either 1 or 2
                    if (from[0] === 1 && colDifference === 0 && 
                        rowDifference === 2 && 
                        gameState.board[from[0]+1][from[1]] === '.'
                    ) {
                        return true;
                    } else if(rowDifference === 1 && colDifference === 0){
                        return true;
                    } else {
                    return false
                }
            }

        default:
            return false
    }
}

function isPathClear(from,to) {
    const moveRow = Math.sign(to[0] - from[0]);
    const moveCol = Math.sign(to[1] - from[1]);

    let row = from[0] + moveRow;
    let col = from[1] + moveCol;

    const isHorizontal = moveRow === 0;
    const isVertical = moveCol === 0;
    const isDiagonal = Math.abs(to[0]-from[0]) === Math.abs(to[1]-from[1]);

    if (!isHorizontal && !isVertical && !isDiagonal) {return false}
    if (moveRow === 0 && moveCol === 0) {return false};

    while (row !== to[0] || col !== to[1]) {
        if (gameState.board[row][col] !== '.') {
            return false
        }
        row += moveRow;
        col += moveCol;
    }
    return true;
}

function isSquareAttacked(targetSquare, attackerColor) {
    const [targetRow, targetCol] = targetSquare;
    for (let i = 0; i < 8; i++){
        for (let j = 0; j < 8; j++) {
            const piece = gameState.board[i][j];
            if(getPieceColor(piece) === attackerColor && canPieceAttack(piece, [i,j], [targetRow, targetCol])) {
                return true;
            }
        }
    }
    return false;
}

function isKingInCheck(color){
    // TODO 1: Identify the king symbol based on color.
    const king = color === 'white' ? 'K' : 'k';
    // TODO 2: Find the king's coordinates on the board.
    let positionKing = null;
    outerloop:
    for (let i = 0; i < 8; i++){
        for (let j = 0; j < 8; j++) {
            if(gameState.board[i][j] === king) {
                positionKing = [i,j]
                break outerloop;
            }
        }
    }
    if(positionKing === null) {
        throw new Error(chalk.yellow(`Error, ${color} king is Missing!`))
    };         
    // TODO 3: Identify the opponent's color.
    const opponent = color === 'white' ? 'black' : 'white';
    // TODO 4: Loop through all 64 board squares.
   return isSquareAttacked(positionKing, opponent);
}

function canPieceAttack(piece, from, to) {
    // 1. Identify the piece type
    const pieceType = piece.toLowerCase()
    // TODO 2: Calculate rowDifference and colDifference.
    const rowDifference = to[0] - from[0];
    const colDifference = to[1] - from[1];

    switch(pieceType){
        case 'r':
            if(rowDifference !== 0 && colDifference !== 0){
                return false;
            }
            if (!isPathClear(from,to)){return false}
            if(rowDifference === 0 || colDifference === 0){
                return true;
            } else {
                return false
            }

        case 'n':
            if (Math.abs(rowDifference) === 2 && Math.abs(colDifference) === 1){
                return true;
            } else if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 2){
                return true;
            } return false;

        case 'b':
            if (Math.abs(rowDifference) === Math.abs(colDifference) && colDifference !== 0){
                if (!isPathClear(from,to)){return false} 
                return true;
            }
            return false

        case 'q':
            if (Math.abs(rowDifference) === Math.abs(colDifference) && colDifference !== 0 ){
                if (!isPathClear(from,to)){
                    return false
                } return true
            } else if (rowDifference === 0 || colDifference === 0) {
                if (!isPathClear(from,to)){
                    return false
                } return true
            }

        break;
        case 'k':
            if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 0) {
                return true;
            } else if(Math.abs(rowDifference) === 0 && Math.abs(colDifference) === 1){
                return true;
            } else if(Math.abs(rowDifference) === 1 && Math.abs(colDifference) === 1){
                return true;
            } return false;

        case 'p':
            const pieceColor = getPieceColor(piece)
            if(
                pieceColor === 'white' &&
                rowDifference === -1 &&
                Math.abs(colDifference) === 1
            ){
                return true
            } else if (
                pieceColor === 'black' &&
                rowDifference === 1 &&
                Math.abs(colDifference) === 1
            ) {
                return true
            } else {return false}

        default:
            return false
    }
}

function makeMove(from, to) {
    const tempPiece = gameState.board[from[0]][from[1]];
    const tempTarget = gameState.board[to[0]][to[1]];
    const epMove = isEnPassantMove(tempPiece,from, to);
    const capturedEpPawn = epMove ? gameState.board[from[0]][to[1]] : '.';

    gameState.board[from[0]][from[1]] = ".";
    gameState.board[to[0]][to[1]] = tempPiece;

    if (epMove) {
        gameState.board[from[0]][to[1]] = '.';
    }

    const inCheck = isKingInCheck(gameState.currentPlayer)
    gameState.board[from[0]][from[1]] = tempPiece;
    gameState.board[to[0]][to[1]] = tempTarget
    if (epMove) {
        gameState.board[from[0]][to[1]] = capturedEpPawn;
    }
    return !inCheck
}

function commitMove(from, to) {
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;
    const piece = gameState.board[fromRow][fromCol]
    
    updateCastlingRights(piece, from, to);
    if (isCastlingMove(piece,from,to)) {
        const isKingSide = toCol === 6;
        const rookFromCol = isKingSide ? 7 : 0;
        const rookToCol = isKingSide ? 5 : 3;
        const rook = gameState.board[fromRow][rookFromCol];

        gameState.board[toRow][toCol] = piece;
        gameState.board[fromRow][fromCol] = '.';
        gameState.board[fromRow][rookToCol] = rook;
        gameState.board[fromRow][rookFromCol] = '.';
        gameState.enPassantTarget = null;
        return;
    }

    if (isEnPassantMove(piece, from, to)) {
        gameState.board[toRow][toCol] = piece;
        gameState.board[fromRow][fromCol] = '.';
        gameState.board[fromRow][toCol] = '.';
        gameState.enPassantTarget = null;
        return;
    }

    gameState.board[toRow][toCol] = piece;
    gameState.board[fromRow][fromCol] = '.';

    if (piece.toLowerCase() === 'p' && Math.abs(toRow - fromRow) === 2) {
        gameState.enPassantTarget = [(fromRow + toRow) / 2, fromCol];
    } else {
        gameState.enPassantTarget = null;
    }
}

function hasLegalMove(color) {
    const prevPlayer = gameState. currentPlayer;
    gameState.currentPlayer = color;

    for (let i = 0; i< 8; i++){
        for (let j = 0; j < 8; j++){
            let piece = gameState.board[i][j];
            let pieceColor = getPieceColor(gameState.board[i][j]);
            if (pieceColor === color) {

                for (let row = 0; row < 8; row++){
                    for (let col = 0; col < 8; col++) {

                        if ( validatePieceMovement(piece, ([i,j]),([row,col]) ) ){
                            if ( 
                                getPieceColor(gameState.board[row][col]) !== color &&
                                makeMove( ([i,j]),([row,col]) ) 
                            ){
                                gameState.currentPlayer = prevPlayer;
                                return true
                            } 
                        }

                    }
                }

            }
        }
    }
    gameState.currentPlayer = prevPlayer;
    return false
}

function askPromotion(question){
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    return new Promise((resolve) => {
        rl.question(question, (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}

async function promotePawn(to, color) {

    const promotionOptions = {
        '1': color === 'white' ? 'Q' : 'q',
        '2': color === 'white' ? 'R' : 'r',
        '3': color === 'white' ? 'N' : 'n',
        '4': color === 'white' ? 'B' : 'b'
    };

    while (true) {
        console.log(chalk.yellow('Promote pawn to:'));
        console.log(chalk.cyan('1. Queen'));
        console.log(chalk.cyan('2. Rook'));
        console.log(chalk.cyan('3. Knight'));
        console.log(chalk.cyan('4. Bishop'));

        const answer = await askPromotion(
            chalk.blue('Enter your choice (1-4): ')
        );

        if (promotionOptions[answer]) {
            gameState.board[to[0]][to[1]] = promotionOptions[answer];
            return true;
        }

        console.log(chalk.red('Invalid choice. Please try again.'));
    }
}

function updateCastlingRights(piece, from, to) {
    const capturedPiece = gameState.board[to[0]][to[1]]
    if (piece === 'K') {
        gameState.whiteKingSide = false,
        gameState.whiteQueenSide = false
    }
    if (piece === 'k') {
        gameState.blackKingSide = false,
        gameState.blackQueenSide = false
    }
    if ((piece === 'R' && from[0] === 7 && from[1] === 0) || 
        ( capturedPiece === 'R' && to[0] === 7 && to[1] === 0) ) 
    {
        gameState.whiteQueenSide = false
    }
    if ((piece === 'R' && from[0] === 7 && from[1] === 7) || 
        (capturedPiece === 'R' && to[0] === 7 && to[1] === 7) ) {
        gameState.whiteKingSide = false
    }
    if ((piece === 'r' && from[0] === 0 && from[1] === 0) || 
        (capturedPiece === 'r' && to[0] === 0 && to[1] === 0) ) {
        gameState.blackQueenSide = false
    }
    if ((piece === 'r' && from[0] === 0 && from[1] === 7) || 
        (capturedPiece === 'r' && to[0] === 0 && to[1] === 7) ) {
        gameState.blackKingSide = false
    }
}

function isCastlingMove(piece, from, to) {
    return piece.toLowerCase() === 'k' && from[0] === to[0] && Math.abs(to[1] - from[1]) === 2;
}

function isEnPassantMove(piece, from, to) {
    if (piece.toLowerCase() !== 'p' || !gameState.enPassantTarget) return false;
    const [epRow, epCol] = gameState.enPassantTarget;
    const [toRow, toCol] = to;
    const rowDiff = toRow - from[0];
    const colDiff = Math.abs(toCol - from[1]);
    const expectedRowDiff = piece === 'P' ? -1 : 1;

    return (
        toRow === epRow &&
        toCol === epCol &&
        rowDiff === expectedRowDiff &&
        colDiff === 1 &&
        gameState.board[toRow][toCol] === '.'
    );
}

function validateCastling(piece, from, to) {
    const color = getPieceColor(piece);
    const [fromRow, fromCol] = from;
    const [toRow, toCol] = to;

    if(piece.toLowerCase() !== 'k' || fromRow !== toRow || Math.abs(toCol - fromCol) !== 2) {
        return false;
    }

    const homeRow = color === 'white' ? 7 : 0;
    const expectedRook = color === 'white' ? 'R' : 'r';
    const opponent = color === 'white' ? 'black' : 'white';

    if (fromRow !== homeRow || fromCol !== 4) {
        console.log('starting piece is not a King')
        return false;
    }

    if (isSquareAttacked([homeRow, 4], opponent)) {
        console.log('king is in check condition!')
        return false;
    }

    if (toCol === 6) {
        const hasRight = color === 'white' ? gameState.whiteKingSide : gameState.blackKingSide;
        
        if (!hasRight) {
            console.log('kingside castling is false')
            return false;
        }
        if (gameState.board[homeRow][7] !== expectedRook) {
            console.log('your rook is missing')
            return false
        };
        if (gameState.board[homeRow][5] !== '.' || gameState.board[homeRow][6] !== '.') {
            console.log('squares between king and rook are not empty')
            return false;
        }
        if (isSquareAttacked([homeRow, 5], opponent) || isSquareAttacked([homeRow, 6], opponent)) {
            console.log('king passes through to an attacked square')
            return false;
        }
        return true;
    }
    if (toCol === 2) {
        const hasRight = color === 'white' ? gameState.whiteQueenSide : gameState.blackKingSide;

        if (!hasRight) {
            console.log('queenside castling is false')
            return false;
        }
        if (gameState.board[homeRow][0] !== expectedRook) {
            console.log('queenside rook is missing')
            return false;
        }
        if (
            gameState.board[homeRow][1] !== '.' ||
            gameState.board[homeRow][2] !== '.' ||
            gameState.board[homeRow][3] !== '.'
        ) {
            console.log('squares queenside between king and rook are not empty')
            return false;
        }

        if (isSquareAttacked([homeRow, 3], opponent) || isSquareAttacked([homeRow, 2], opponent)) {
            console.log('king passes through to an attacked square')
            return false;
        }
        return true;
    }

    return false;
}

main();