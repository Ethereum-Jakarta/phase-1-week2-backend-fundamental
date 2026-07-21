import readline from "readline";
import fs from "fs/promises";
import chalk from "chalk";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

type TUser = {
  username: string;
  password: string;
  highestScore: number | null; // jumlah tebakan terbaik (makin kecil makin bagus)
};

let users: TUser[] = [];
let currentUser: TUser | null = null;

// Helper buat nanya pertanyaan lewat readline pake Promise (biar bisa async/await)
function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
}

// Baca data pengguna dari file JSON
async function loadUsers() {
  try {
    const data = await fs.readFile("./src/users.json", "utf8");
    users = JSON.parse(data);
  } catch (err) {
    console.log(
      chalk.yellow("Tidak ada file src/users.json. Akan dibuat file baru."),
    );
    users = [];
  }
}

async function saveUsers() {
  await fs.writeFile("./src/users.json", JSON.stringify(users, null, 2));
}

async function login() {
  console.log(chalk.cyan.bold("\n=== LOGIN ==="));
  const username = await ask(chalk.white("Username: "));
  const password = await ask(chalk.white("Password: "));

  const user = users.find(
    (u) => u.username === username && u.password === password,
  );

  if (!user) {
    console.log(chalk.red("Username atau password salah!\n"));
    return startMenu();
  }

  currentUser = user;
  console.log(chalk.green(`\nSelamat datang, ${user.username}!\n`));
  await mainMenu();
}

async function register() {
  console.log(chalk.cyan.bold("\n=== REGISTER ==="));
  const username = await ask(chalk.white("Username: "));

  const exists = users.find((u) => u.username === username);
  if (exists) {
    console.log(chalk.red("Username sudah terdaftar!\n"));
    return startMenu();
  }

  const password = await ask(chalk.white("Password: "));

  const newUser = {
    username,
    password,
    highestScore: null, // jumlah tebakan terbaik (makin kecil makin bagus)
  };

  users.push(newUser);
  await saveUsers();

  console.log(chalk.green("\nRegistrasi berhasil! Silakan login.\n"));
  await startMenu();
}

async function startMenu() {
  console.log(chalk.magenta.bold("=========================="));
  console.log(chalk.magenta.bold("   GUESS THE NUMBER GAME"));
  console.log(chalk.magenta.bold("=========================="));
  console.log(chalk.white("1. Login"));
  console.log(chalk.white("2. Register"));
  console.log(chalk.white("3. Exit"));

  const choice = await ask(chalk.yellow("\nPilih menu: "));

  switch (choice) {
    case "1":
      await login();
      break;
    case "2":
      await register();
      break;
    case "3":
      console.log(chalk.cyan("\nSampai jumpa!"));
      rl.close();
      process.exit(0);
      break;
    default:
      console.log(chalk.red("Pilihan tidak valid!\n"));
      await startMenu();
      break;
  }
}

async function mainMenu() {
  console.log(
    chalk.magenta.bold(`\n=== MAIN MENU (${currentUser?.username}) ===`),
  );
  console.log(chalk.white("1. Mulai Game"));
  console.log(chalk.white("2. Lihat Papan Skor"));
  console.log(chalk.white("3. Logout"));

  const choice = await ask(chalk.yellow("\nPilih menu: "));

  switch (choice) {
    case "1":
      await playGame();
      break;
    case "2":
      await showLeaderboard();
      break;
    case "3":
      console.log(
        chalk.cyan(
          `\nLogout berhasil. Sampai jumpa, ${currentUser?.username}!\n`,
        ),
      );
      currentUser = null;
      await startMenu();
      break;
    default:
      console.log(chalk.red("Pilihan tidak valid!\n"));
      await mainMenu();
      break;
  }
}

async function showLeaderboard() {
  console.log(chalk.cyan.bold("\n=== PAPAN SKOR (TOP 10) ==="));

  const ranked = users
    .filter((u) => u.highestScore !== null && u.highestScore !== undefined)
    .sort((a, b) => a.highestScore! - b.highestScore!)
    .slice(0, 10);

  if (ranked.length === 0) {
    console.log(chalk.gray("Belum ada skor yang tercatat.\n"));
  } else {
    ranked.forEach((u, idx) => {
      console.log(
        chalk.white(`${idx + 1}. ${u.username} - ${u.highestScore} tebakan`),
      );
    });
    console.log("");
  }

  await mainMenu();
}

async function playGame() {
  const target = Math.floor(Math.random() * 100) + 1;
  // console.log("🚀 ~ playGame ~ target:", target);

  let attempts = 0;

  console.log(chalk.cyan.bold("\n=== TEBAK ANGKA (1 - 100) ==="));

  await makeGuess();

  async function makeGuess() {
    const input = await ask(chalk.white("Masukkan tebakan angka: "));
    const guess = Number(input);

    if (Number.isNaN(guess) || guess < 1 || guess > 100) {
      console.log(chalk.red("Masukkan angka yang valid antara 1 - 100!\n"));
      return makeGuess();
    }

    attempts++;

    if (guess < target) {
      console.log(chalk.blue("Terlalu rendah!\n"));
      return makeGuess();
    } else if (guess > target) {
      console.log(chalk.yellow("Terlalu tinggi!\n"));
      return makeGuess();
    } else {
      console.log(
        chalk.green.bold(
          `\nSelamat! Kamu berhasil menebak angka ${target} dalam ${attempts} kali percobaan!\n`,
        ),
      );

      if (
        currentUser?.highestScore === null ||
        currentUser?.highestScore === undefined ||
        attempts < currentUser?.highestScore
      ) {
        currentUser!.highestScore = attempts;

        const idx = users.findIndex(
          (u) => u.username === currentUser?.username,
        );
        users[idx] = currentUser!;
        await saveUsers();

        console.log(chalk.magenta("Skor terbaikmu baru saja tercatat!\n"));
      }

      await mainMenu();
    }
  }
}

// Fungsi utama untuk menjalankan aplikasi
async function main() {
  await loadUsers();
  await startMenu();
}

main();
