import { join } from "path";
import type { TEmployee, TSession, TRole, Callback } from "../types";

const EMPLOYEE_FILE_PATH = join(import.meta.dir, "../data/employee.json");
const SESSION_FILE_PATH = join(import.meta.dir, "../data/session.json");

class Employee implements TEmployee {
  username: string;
  password: string;
  position: TRole;
  login: boolean;

  constructor(username: string, password: string, position: TRole) {
    this.username = username;
    this.password = password;
    this.position = position;
    this.login = false;
  }

  static register(
    name: string,
    password: string,
    role: TRole,
    cb: Callback<[TEmployee, number]>,
  ): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);

      let exists = data.find((emp) => emp.username === name);
      if (exists) {
        return cb(`Username "${name}" sudah terdaftar`);
      }

      Bun.password
        .hash(password, { algorithm: "bcrypt", cost: 10 })
        .then((hashedPassword) => {
          let obj = new Employee(name, hashedPassword, role);
          let newData = [...data, obj];

          Bun.write(EMPLOYEE_FILE_PATH, JSON.stringify(newData))
            .then(() => {
              cb(null, [obj, newData.length]);
            })
            .catch((err) => {
              cb(err.message);
            });
        })
        .catch((err) => {
          cb(err.message);
        });
    });
  }

  static login(
    username: string,
    password: string,
    cb: Callback<TEmployee>,
  ): void {
    this.getSession((err, session) => {
      if (err || !session) return cb(err);
      if (session.username) {
        return cb(
          `User "${session.username}" masih login. Logout dulu sebelum login user lain.`,
        );
      }

      this.findAll((err, data) => {
        if (err || !data) return cb(err);

        let user = data.find((emp) => emp.username === username);
        if (!user) {
          return cb("Username atau password salah");
        }

        Bun.password
          .verify(password, user.password)
          .then((isMatch) => {
            if (!isMatch) {
              return cb("Username atau password salah");
            }

            let newSession: TSession = {
              username: user.username,
              role: user.position,
            };

            Bun.write(SESSION_FILE_PATH, JSON.stringify(newSession))
              .then(() => {
                cb(null, user);
              })
              .catch((err) => {
                cb(err.message);
              });
          })
          .catch((err) => {
            cb(err.message);
          });
      });
    });
  }

  static logout(cb: Callback<string>): void {
    this.getSession((err, session) => {
      if (err || !session) return cb(err);
      if (!session.username) {
        return cb("Tidak ada user yang login");
      }

      let emptySession: TSession = { username: null, role: null };

      Bun.write(SESSION_FILE_PATH, JSON.stringify(emptySession))
        .then(() => {
          cb(null, session.username as string);
        })
        .catch((err) => {
          cb(err.message);
        });
    });
  }

  static getSession(cb: Callback<TSession>): void {
    let file = Bun.file(SESSION_FILE_PATH);
    file
      .json()
      .then((data) => {
        cb(null, data as TSession);
      })
      .catch((err) => {
        cb(err.message);
      });
  }

  static findAll(cb: Callback<TEmployee[]>): void {
    let file = Bun.file(EMPLOYEE_FILE_PATH);
    file
      .json()
      .then((data) => {
        cb(null, data as TEmployee[]);
      })
      .catch((err) => {
        cb(err.message);
      });
  }
}

export default Employee;
