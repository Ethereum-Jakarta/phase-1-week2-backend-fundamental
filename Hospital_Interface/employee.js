const Patient = require("./patient");

/*
ini file yang akan kalian pakai sebagai model, file model ini berfungsi untuk melakukan perubahan pada data json kita.
jadi disini kalian akan sering read/write file json yang akan kita jadikan sebagai penyimpanan.
 setiap command WAJIB memakai asynchronous jadi bole pake callback, promise , atau async/await
*/
let fs = require("fs").promises;

class Employee {
  constructor(username, password, position) {
    this.username = username
    this.password = password
    this.position = position // admin } dokter
    this.login = false;
  }

  // lanjutkan method lain
  static async register(username, password, role) {
    const employees = await this.findAll();

    if (employees.find(e => e.username === username)) {
      throw "Username already exists";
    }

    const emp = new Employee(username, password, role);
    employees.push(emp);
    await this.save(employees);
    return { emp, total: employees.length };
  }

  static async findAll(cb) {
    try {
      const data = await fs.readFile("./employee.json", "utf-8");
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  }

  static async save(data, cb) {
      await fs.writeFile("./employee.json", JSON.stringify(data, null,2), cb);
  }

  static async login(name, password, cb) {
    const empLogin = await this.findAll();
    const user = await empLogin.find(emp => emp.username === name && emp.password === password);

    if (!user) {
    return cb(new Error("Invalid username or password"));
  }
    if (user.login) {
      return cb(new Error(`Hallo, ${user.username} you are already logged in.`));
    }


    if (empLogin.find(emp => emp.login === true)) {
      return cb(new Error("Another user is currently logged in. Please logout first."));
    }
    user.login = true;
    await this.save(empLogin);
    console.log(`Hallo ${user.username}, Welcome to Hospital System.`); //debugging
    return user;
  }

  static async logout() {
    const empData = await this.findAll();
    const loggedInUser = empData.find(emp => emp.login === true);

    loggedInUser.login = false;
    await this.save(empData);
    return loggedInUser;
  }

  static async getCurrentUser() {
    try {
      const empData = await this.findAll();
      const loggedInUser = await empData.find(emp => emp.login === true);
      //console.log("Current logged in user:", loggedInUser); //debugging
      return loggedInUser;
    } catch (err) {
      throw err;
    }
  }
}

module.exports = Employee;