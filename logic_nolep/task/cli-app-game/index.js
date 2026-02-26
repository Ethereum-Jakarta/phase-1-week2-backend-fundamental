import readline from 'readline';
import fs from 'fs/promises';
import chalk from 'chalk';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let users = [];
let currentUser = null;

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve))
}

// Baca data pengguna dari file JSON
async function loadUsers() {
  try {
    const data = await fs.readFile('users.json', 'utf8');
    users = JSON.parse(data);
  } catch (err) {
    console.log('Tidak ada file users.json. Akan dibuat file baru.');
  }
}

async function saveUsers() {
  await fs.writeFile('users.json', JSON.stringify(users, null, 2));
}

async function login() {
  // tulis code di sini
  console.clear()

  if (currentUser) {
    console.log(chalk.red('Sudah login! Logout dahulu.'))
    return
  }
  
  console.log(chalk.blue.bold('--- Login ---'))
  const username = (await question(chalk.yellow('Username: '))).toLowerCase()
  const password = await question(chalk.yellow('Password: '))

  await loadUsers()

  const user = users.find((u) => u.username === username && u.password === password);
  if (!user) {
    console.log(chalk.red.bold('Username atau Password salah!'))
  } else {
    currentUser = user
    console.log(chalk.green.bold(`Hello, ${username}!`))

    await mainMenu()
  }
}

async function register() {
  // tulis code di sini
  console.clear()

  if (currentUser) {
    console.log(chalk.red('Logout dulu sebelum register!'))
    return
  }

  console.log(chalk.blue.bold('--- Register ---'))
  const username = (await question(chalk.yellow('Username: '))).toLowerCase()
  const password = await question(chalk.yellow('Password: '))

  if (!username || !password) {
    console.log(chalk.red('Username dan password tidak boleh kosong!'))
    return
  }

  await loadUsers()

  const existingUser = users.find(u => u.username === username);
  if (existingUser) {
    console.log(chalk.red('Username sudah dipakai!'))
  } else {
    users.push({
        username,
        password, 
        highestScore: null
    })

    await saveUsers()

    console.log(chalk.green.bold(`Registrasi berhasil!`))
  }
}

async function startMenu() {
  // tulis code di sini
  while(true) {
      console.log('\n')
      console.log(chalk.yellow.bold('--- Guessing Game ---'))
      console.log('1. Login')  
      console.log('2. Register')  
      console.log('3. Keluar')  

      const choice = await question(chalk.blue.bold("Pilih opsi: "))
      switch(choice) {
        case '1': 
            await login();
            break;
        case '2':
            await register();
            break;
        case '3':
            console.log(chalk.green.bold('Good bye!'));
            rl.close();
            return;
        
        default:
            console.log(chalk.red("Pilihan tidak valid!"));
      }
    }
}

// ... (kode lainnya tetap sama)

async function mainMenu() {
  // tulis code di sini
  while(true) {
      console.log('\n')
      console.log(chalk.yellow.bold('--- Main Menu ---'))
      console.log('1. Mulai Game')  
      console.log('2. Lihat Papan Skor')  
      console.log('3. Logout')  

      const choice = await question(chalk.blue.bold("Pilih opsi: "))
      switch(choice) {
        case '1': 
            await playGame();
            break;
        case '2':
            await showLeaderboard();
            break;
        case '3':
            await logout();
            break;
        
        default:
            console.log(chalk.red("Pilihan tidak valid!"));
      }
    }
}

async function showLeaderboard() {
  // tulis code di sini
  console.clear()
  
  console.log(chalk.yellow.bold('--- Papan Skor (Top 10) ---'))

  await loadUsers()

  const topPlayer = users.filter((u) => u.highestScore !== null).sort((a, b) => a.highestScore - b.highestScore).slice(0, 10)

  topPlayer.forEach((user, i) => {
    console.log(`${i+1}. ${user.username}: ${user.highestScore} percobaan`)
  })
}

async function playGame() {
  // tulis code di sini
  console.clear()

  console.log(chalk.yellow.bold('--- Tebak Angka ---'))
  console.log('Tebak angka antara 1 dan 100')

  const target = Math.floor(Math.random() * 100) + 1
  let guessCount = 0;

    while (true) {
        const input = await question(chalk.blue('Tebakan Anda: '))
        const guess = parseInt(input)
        guessCount++

        if (isNaN(guess) || guess < 1 || guess > 100) {
            console.log(chalk.red.bold('Masukkan angka yang valid (1 - 100)!'))
            continue
        } 

        if (guess < target) {
            console.log(chalk.yellow('Terlalu rendah!'))
        } else if (guess > target) {
            console.log(chalk.yellow('Terlalu tinggi!'))
        } else {
            break
        }
    }

  console.log(chalk.green.bold(`Selamat, Anda benar! Anda menebak dalam ${guessCount} percobaan.`))

  const user = users.find(u => u.username === currentUser.username)
  if (user) {
    if (user.highestScore === null || guessCount < user.highestScore) {
      user.highestScore = guessCount
      currentUser.highestScore = guessCount
      
      console.log(chalk.green.bold('Ini adalah skor tertinggi baru Anda!'))
      await saveUsers()
    }
  }
}

async function logout() {
    console.clear();

    console.log(chalk.blue.bold('--- Logout ---'));

    if (currentUser) {
        console.log(chalk.green.bold(`Logout berhasil!`))
        currentUser = null
        await startMenu()
    } else {
        console.log(chalk.red.bold('Anda tidak sedang login!'))
    }
}
  
// Fungsi utama untuk menjalankan aplikasi
async function main() {
  await loadUsers();
  startMenu();
}

main();