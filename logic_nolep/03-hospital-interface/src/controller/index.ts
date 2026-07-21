import Patient from "../model/patient";
import Employee from "../model/employee";
import HospitalView from "../view";
import type { TRole } from "../types";

class HospitalController {
  static register(name: string, password: string, role: TRole): void {
    Employee.register(name, password, role, (err, objArr) => {
      if (err || !objArr) return HospitalView.ErrorView(err);
      HospitalView.registerView(objArr);
    });
  }

  static login(username: string, password: string): void {
    Employee.login(username, password, (err, user) => {
      if (err || !user) return HospitalView.ErrorView(err);
      HospitalView.loginView(user);
    });
  }

  static logout(): void {
    Employee.logout((err, username) => {
      if (err || !username) return HospitalView.ErrorView(err);
      HospitalView.logoutView(username);
    });
  }

  static addPatient(id: string, name: string, diseases: string[]): void {
    Employee.getSession((err, session) => {
      if (err || !session) return HospitalView.ErrorView(err);
      if (!session.username)
        return HospitalView.ErrorView("Harus login terlebih dahulu");
      if (session.role !== "dokter")
        return HospitalView.ErrorView(
          "Hanya dokter yang boleh menambah pasien",
        );

      Patient.addPatient(id, name, diseases, (err, objArr) => {
        if (err || !objArr) return HospitalView.ErrorView(err);
        HospitalView.addPatientView(objArr);
      });
    });
  }

  static updatePatient(id: string, name: string, diseases: string[]): void {
    Employee.getSession((err, session) => {
      if (err || !session) return HospitalView.ErrorView(err);
      if (!session.username)
        return HospitalView.ErrorView("Harus login terlebih dahulu");
      if (session.role !== "dokter")
        return HospitalView.ErrorView(
          "Hanya dokter yang boleh mengubah data pasien",
        );

      Patient.updatePatient(id, name, diseases, (err, patient) => {
        if (err || !patient) return HospitalView.ErrorView(err);
        HospitalView.updatePatientView(patient);
      });
    });
  }

  static deletePatient(id: string): void {
    Employee.getSession((err, session) => {
      if (err || !session) return HospitalView.ErrorView(err);
      if (!session.username)
        return HospitalView.ErrorView("Harus login terlebih dahulu");
      if (session.role !== "dokter")
        return HospitalView.ErrorView(
          "Hanya dokter yang boleh menghapus data pasien",
        );

      Patient.deletePatient(id, (err, patient) => {
        if (err || !patient) return HospitalView.ErrorView(err);
        HospitalView.deletePatientView(patient);
      });
    });
  }

  static show(type: string): void {
    Employee.getSession((err, session) => {
      if (err || !session) return HospitalView.ErrorView(err);

      if (type === "employee") {
        if (session.role !== "admin")
          return HospitalView.ErrorView(
            "Hanya admin yang boleh melihat semua data employee",
          );
        Employee.findAll((err, data) => {
          if (err || !data) return HospitalView.ErrorView(err);
          HospitalView.showEmployeeView(data);
        });
      } else if (type === "patient") {
        Patient.findAll((err, data) => {
          if (err || !data) return HospitalView.ErrorView(err);
          HospitalView.showPatientView(data);
        });
      } else {
        HospitalView.ErrorView(
          `Tipe "${type}" tidak dikenali. Gunakan employee/patient`,
        );
      }
    });
  }

  static findPatientBy(type: string, value: string): void {
    if (type === "name") {
      Patient.findByName(value, (err, data) => {
        if (err) return HospitalView.ErrorView(err);
        HospitalView.findPatientView(data ?? null);
      });
    } else if (type === "id") {
      Patient.findById(value, (err, data) => {
        if (err) return HospitalView.ErrorView(err);
        HospitalView.findPatientView(data ?? null);
      });
    } else {
      HospitalView.ErrorView(
        `Tipe pencarian "${type}" tidak dikenali. Gunakan name/id`,
      );
    }
  }

  static help(): void {
    HospitalView.helpView();
  }
}

export default HospitalController;
