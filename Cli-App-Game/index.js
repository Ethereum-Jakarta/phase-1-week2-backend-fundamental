import fs from 'fs/promises';
import chalk from 'chalk';
import { input, password } from '@inquirer/prompts';

let users = [];
let currentUser = null;

// Baca data pengguna dari file JSON
async function loadUsers() {
  try {
    const data = await fs.readFile('player.json', 'utf8');
    users = JSON.parse(data);
  } catch (err) {
    console.log('Loading player data failed.');
  }
}

async function saveUsers() {
  await fs.writeFile('player.json', JSON.stringify(users, null, 2));
}

async function login() {
  // tulis code di sini
  console.log(chalk.blue.bold('=== Login ==='));
  const username = await input({ message: chalk.yellow('Username: ') });
  const userPassword = await password({
    message: chalk.yellow('Password: '),
    mask: '*'
  });

  const user = users.find(u => u.username === username && u.password === userPassword);

  try {
    if (user) {
      currentUser = user;
      user.status = 'online';
      user.lastLogin = new Date().toISOString();
      await saveUsers();
      console.log(chalk.green('Login successful!'));
      console.log(chalk.cyan(`Welcome back, ${username}!`));
      await mainMenu();
    } else {
      console.log(chalk.red('Invalid username or password.'));
    }
  } catch (err) {
    console.error('Error during login:', err);
  }
}

async function register() {
  // tulis code di sini
  console.clear();
    console.log(chalk.blue.bold('=== Register ==='));
    const username = await input({ message: chalk.yellow('Choose a username: ') });
    const userPassword = await password({
      message: chalk.yellow('Create a password: '),
      mask: '*'
    });

  // Check if user already exists
  if (users.some(u => u.username === username)) {
    console.log(chalk.red('Username already taken.'));
    return;
  }

  // Create new user
  const newUser = { username, password: userPassword, status: 'offline', lastLogin: null, score: 0 };
  users.push(newUser);
  await saveUsers();
  console.clear();
  console.log(chalk.green('Registration successful!'));
  console.log(chalk.cyan(`Hello, ${username}!`));
  startMenu();
}

async function startMenu() {
  // tulis code di sini
  console.log(chalk.yellow.bold('=== Welcome to the Guessing Game ==='));
  console.log(chalk.cyan('1. Login'));
  console.log(chalk.cyan('2. Register'));
  console.log(chalk.cyan('3. Exit'));

  try {
  const answer = await input({ message: chalk.blue('Enter your choice (1-3): ') });
    switch (answer) {
      case '1':
        await login();
        break;
      case '2':
        await register();
        break;
      case '3':
        console.log(chalk.green('Exiting the game. Goodbye!'));
        process.exit(0);
      default:
        console.clear();
        console.log(chalk.red('Invalid choice. Please try again.'));
        startMenu();
    }
  }
  catch (err) {
    console.error('Error in startMenu:', err);
  }} 

async function mainMenu() {
  // tulis code di sini
  while (currentUser) {
    console.clear();
  console.log(chalk.blue.bold('=== Main Menu ==='));
  console.log(chalk.cyan('1. Play Game'));
  console.log(chalk.cyan('2. Show Leaderboard'));
  console.log(chalk.cyan('3. Logout'));
    try {
  const answer = await input({ message: chalk.yellow('Enter your choice (1-3): ') });
    switch (answer) {
      case '1':
        await playGame();
        break;
      case '2':
        await showLeaderboard();
        break;
      case '3':
        currentUser.status = 'offline';
        await saveUsers();
        currentUser = null;
        console.log(chalk.green('Logged out successfully.'));
        return startMenu();
      default:
        console.log(chalk.red('Invalid choice. Please try again.'));
        mainMenu();
    }
  }
  catch (err) {
    console.error('Error in mainMenu:', err);
  }
  }
}

async function showLeaderboard() {
  // tulis code di sini
  console.clear();
  console.log(chalk.blue.bold('=== Leaderboard ==='));
  const sortedUsers = [...users].sort((a, b) => a.score - b.score);
  sortedUsers.forEach((user, index) => {
    console.log(chalk.cyan(`${index + 1}. ${user.username}: ${user.score} attempts`));
  });
  await input({ message: chalk.blue('Press Enter to return to the main menu...') });
  await mainMenu();
}

async function playGame() {
  console.clear();
  console.log(chalk.blue.bold('=== Guess the Number ==='));
  console.log(chalk.cyan('Pick a number between 1 and 100.'));

  const numberToGuess = Math.floor(Math.random() * 100) + 1;
  let attempts = 0;

  while (true) {
    const guess = await input({ message: chalk.yellow('Enter your guess: ') });
    const parsedGuess = Number(guess);
    if (!Number.isInteger(parsedGuess) || parsedGuess < 1 || parsedGuess > 100) {
      console.log(chalk.red('Please enter a valid number between 1 and 100.'));
      continue;
    }
    attempts++;

    if (parsedGuess === numberToGuess) {
      if (attempts < currentUser.score || currentUser.score === 0) {
        console.log(chalk.green(`Congratulations! This is your new best score: ${attempts} attempts!`));
        currentUser.score = attempts;
      } else {
        console.log(chalk.green(`Congratulations! You guessed the correct number in ${attempts} attempts!`));
      }
      await saveUsers();
      break;
    }

    if (parsedGuess < numberToGuess) {
      console.log(chalk.red('Try a higher number.'));
    } else {
      console.log(chalk.red('Try a lower number.'));
    }
  }
  await input({ message: chalk.blue('Press Enter to return to the main menu...') });
  await mainMenu();
}

// Fungsi utama untuk menjalankan aplikasi
async function main() {
  await loadUsers();
  await startMenu();
}

mainMenu();