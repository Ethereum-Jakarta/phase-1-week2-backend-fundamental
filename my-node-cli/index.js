import { input, password, select } from '@inquirer/prompts'
import fs from 'fs/promises';
import readline from 'readline';
import chalk from 'chalk';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const dataFile = 'users.json';

async function loadUsers() {
    try {
        const data = await fs.readFile(dataFile, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

async function saveUsers(users) {
    await fs.writeFile(dataFile, JSON.stringify(users, null, 2));
}

function question(query) {
    return new Promise((resolve) => rl.question(query, resolve));
}

async function login() {
    console.clear();
    console.log(chalk.blue.bold('=== login ==='));
    // const username = await question(chalk.yellow('Username: '));
    // const password =  await askHidden(chalk.yellow('Password: '));
    const username = await input({ message: chalk.yellow('Username: ')});
    const userPassword = await password({
      message: chalk.yellow('Password: '),
      mask: '*'
    });

    const users = await loadUsers();
    const user = users.find(u => u.username === username && u.password === userPassword);

    if (user) {
        user.status = 'online';
        user.lastLogin = new Date().toISOString();
        await saveUsers(users);
        console.log(chalk.green('Login successful!'));
        console.log(chalk.cyan(`Welcome back, ${username}!`));
    } else {
        console.log(chalk.red('Invalid username or password.'));
    }
}

async function register() {
    console.clear();
    console.log(chalk.blue.bold('=== Register ==='));
    const username = await input({message: chalk.yellow('Username: ')});
    const userPassword = await password({
      message: chalk.yellow('Password: '),
      mask: '*'
    });

    const users = await loadUsers();
    if (users.some(u => u.username === username)) {
    console.log(chalk.red('Username already exists.'));
  } else {
    users.push({
      username,
      userPassword,
      status: 'offline',
      lastLogin: null
    });
    await saveUsers(users);
    console.log(chalk.green('Registration successful!'));
  }
}

async function logout() {
  console.clear();
  console.log(chalk.blue.bold('=== Logout ==='));
  const username = await input({message: chalk.yellow('Enter your username: ')});

  const users = await loadUsers();
  const user = users.find(u => u.username === username);

  if (user && user.status === 'online') {
    user.status = 'offline';
    await saveUsers(users);
    console.log(chalk.green(`${username} has been logged out.`));
  } else {
    console.log(chalk.red('User not found or not logged in.'));
  }
}

async function listUsers() {
  console.clear();
  console.log(chalk.blue.bold('=== User List ==='));
  const users = await loadUsers();
  users.forEach(user => {
    const statusColor = user.status === 'online' ? chalk.green : chalk.red;
    console.log(chalk.cyan(`Username: ${user.username}`));
    console.log(statusColor(`Status: ${user.status}`));
    console.log(chalk.yellow(`Last Login: ${user.lastLogin || 'Never'}`));
    console.log('-'.repeat(30));
  });
}

async function changePassword() {
    console.clear();
    console.log(chalk.blue.bold('=== Change Password ==='));
    const username = await input({message: chalk.yellow('Username: ')});
    //const username = await question(chalk.yellow('Username: '));

    const users = await loadUsers();
    const user = users.find(u => u.username === username);
    //const newPassword = await question(chalk.yellow('New Password: '));
    //const confirmPassword = await question(chalk.yellow('Confirm New Password: '));
    const newPassword = await input({message: chalk.yellow('New Password: ')});
    const confirmPassword = await input({message: chalk.yellow('Confirm New Password: ')});
    if (newPassword !== confirmPassword) {return console.log(chalk.red('Error: Password is not match!'))} 
    if (user) {
        user.password = newPassword;
        await saveUsers(users);
        console.log(chalk.green('Change password successful!'));
    } else {
        console.log(chalk.red('Invalid username.'));
    }
}

// Function to prompt for hidden password
function askHidden(query, callback) {
  const stdin = process.stdin;
  const stdout = process.stdout;

  stdout.write(query);

  // Save current raw mode state
  const wasRaw = stdin.isRaw;
  stdin.setRawMode(true);
  stdin.resume();
  stdin.setEncoding('utf8');

  let password = '';

  stdin.on('data', function (char) {
    char = char.toString();

    if (char === '\n' || char === '\r' || char === '\u0004') {
      // Enter or Ctrl+D pressed
      stdout.write('\n');
      stdin.setRawMode(wasRaw);
      stdin.pause();
      callback(password);
    } else if (char === '\u0003') {
      // Ctrl+C pressed
      process.exit();
    } else if (char === '\u007F') {
      // Backspace pressed
      if (password.length > 0) {
        password = password.slice(0, -1);
      }
    } else {
      password += char;
    }
  });
}

async function main() {
  /* while (true) {
     console.log('\n');
     console.log(chalk.blue.bold('=== Main Menu ==='));
     console.log(chalk.yellow('1. Login'));
     console.log(chalk.yellow('2. Register'));
     console.log(chalk.yellow('3. Logout'));
     console.log(chalk.yellow('4. List Users'));
     console.log(chalk.yellow('5. Change Password'));
     console.log(chalk.yellow('6. Exit'));
     const choice = await question(chalk.magenta('Enter your choice (1-5): '));
    
     switch (choice) {
       case '1':
         await login();
         break;
       case '2':
         await register();
         break;
       case '3':
         await logout();
         break;
       case '4':
         await listUsers();
         break;
       case '5':
         await changePassword();
         break;
       case '6':
         console.log(chalk.green('Goodbye!'));
         rl.close();
         return;
       default:
         console.log(chalk.red('Invalid choice. Please try again.'));
     }
   }*/
  while (true) {
    console.log('\n');
    // 'select' replaces your manual console.logs and question()
    const choice = await select({
      message: chalk.blue.bold('=== Main Menu ==='),
      choices: [
        { name: '1. Login', value: '1' },
        { name: '2. Register', value: '2' },
        { name: '3. Logout', value: '3' },
        { name: '4. List Users', value: '4' },
        { name: '5. Change Password', value: '5' },
        { name: '6. Exit', value: '6'},
      ],
    });

    // You no longer need to check if choice is valid; 
    // Inquirer only lets them pick from the list!
    if (choice === '1') await login();
    else if (choice === '2') await register();
    else if (choice === '3') await logout();
    else if (choice === '4') await listUsers();
    else if (choice === '5') await changePassword();
    else if (choice === '6') {
      console.log(chalk.green('Goodbye!'));
      process.exit(); // This is the clean way to end a CLI app
    }
  }
}

  main();