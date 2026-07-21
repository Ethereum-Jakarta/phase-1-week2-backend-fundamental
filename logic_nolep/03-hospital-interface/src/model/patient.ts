import Bun from "bun";
import { join } from "path";
import type { TPatient, Callback } from "../types";

const PATIENT_FILE_PATH = join(import.meta.dir, "../data/patient.json");

class Patient implements TPatient {
  id: string;
  name: string;
  diseases: string[];

  constructor(id: string, name: string, diseases: string[]) {
    this.id = id;
    this.name = name;
    this.diseases = diseases;
  }

  static addPatient(
    id: string,
    name: string,
    diseases: string[],
    cb: Callback<[TPatient, number]>,
  ): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);

      let exists = data.find((p) => String(p.id) === String(id));
      if (exists) {
        return cb(`Pasien dengan id ${id} sudah ada`);
      }

      let obj = new Patient(id, name, diseases);
      let newData = [...data, obj];

      Bun.write(PATIENT_FILE_PATH, JSON.stringify(newData))
        .then(() => {
          cb(null, [obj, newData.length]);
        })
        .catch((err) => {
          cb(err.message);
        });
    });
  }

  static updatePatient(
    id: string,
    name: string,
    diseases: string[],
    cb: Callback<TPatient>,
  ): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);

      let idx = data.findIndex((p) => String(p.id) === String(id));
      if (idx === -1) {
        return cb(`Pasien dengan id ${id} tidak ditemukan`);
      }

      data[idx]!.name = name;
      data[idx]!.diseases = diseases;

      Bun.write(PATIENT_FILE_PATH, JSON.stringify(data))
        .then(() => {
          cb(null, data[idx]);
        })
        .catch((err) => {
          cb(err.message);
        });
    });
  }

  static deletePatient(id: string, cb: Callback<TPatient>): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);

      let idx = data.findIndex((p) => String(p.id) === String(id));
      if (idx === -1) {
        return cb(`Pasien dengan id ${id} tidak ditemukan`);
      }

      let removed = data.splice(idx, 1)[0];

      Bun.write(PATIENT_FILE_PATH, JSON.stringify(data))
        .then(() => {
          cb(null, removed);
        })
        .catch((err) => {
          cb(err.message);
        });
    });
  }

  static findAll(cb: Callback<TPatient[]>): void {
    let file = Bun.file(PATIENT_FILE_PATH);
    file
      .json()
      .then((data) => {
        cb(null, data as TPatient[]);
      })
      .catch((err) => {
        cb(err.message);
      });
  }

  static findByName(name: string, cb: Callback<TPatient[]>): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);
      let found = data.filter(
        (p) => p.name.toLowerCase() === name.toLowerCase(),
      );
      cb(null, found);
    });
  }

  static findById(id: string, cb: Callback<TPatient | null>): void {
    this.findAll((err, data) => {
      if (err || !data) return cb(err);
      let found = data.find((p) => String(p.id) === String(id));
      cb(null, found || null);
    });
  }
}

export default Patient;
