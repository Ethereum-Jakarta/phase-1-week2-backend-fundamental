import type { TEmployee, TPatient } from "../types";

class HospitalView {
  static ErrorView(err: string | null | undefined): void {
    console.log(`Error: ${err}`);
  }

  static helpView(): void {
    console.log(`
==========================
HOSPITAL INTERFACE COMMAND
==========================
bun start register <username> <password> <jabatan>
bun start login <username> <password>
bun start addPatient <id> <namaPasien> <penyakit1> <penyakit2> ....
bun start updatePatient <id> <namaPasien> <penyakit1> <penyakit2> ....
bun start deletePatient <id>
bun start logout
bun start show <employee/patient>
bun start findPatientBy: <name/id> <namePatient/idPatient>
    `);
  }

  static registerView(objArr: [TEmployee, number]): void {
    console.log(
      `save data success {"username":${objArr[0].username},"password":${objArr[0].password},"role":${objArr[0].position}}. Total employee : ${objArr[1]}`,
    );
  }

  static loginView(user: TEmployee): void {
    console.log(
      `Login success. Selamat datang ${user.username} (${user.position})`,
    );
  }

  static logoutView(username: string): void {
    console.log(`Logout success. Sampai jumpa ${username}`);
  }

  static addPatientView(objArr: [TPatient, number]): void {
    console.log(
      `save patient success {"id":${objArr[0].id},"name":${objArr[0].name},"diseases":${objArr[0].diseases.join(", ")}}. Total patient : ${objArr[1]}`,
    );
  }

  static updatePatientView(patient: TPatient): void {
    console.log(
      `update patient success {"id":${patient.id},"name":${patient.name},"diseases":${patient.diseases.join(", ")}}`,
    );
  }

  static deletePatientView(patient: TPatient): void {
    console.log(
      `delete patient success {"id":${patient.id},"name":${patient.name}}`,
    );
  }

  static showEmployeeView(data: TEmployee[]): void {
    console.log("=== EMPLOYEE LIST ===");
    data.forEach((emp) => {
      console.log(`- ${emp.username} | ${emp.position}`);
    });
  }

  static showPatientView(data: TPatient[]): void {
    console.log("=== PATIENT LIST ===");
    data.forEach((p) => {
      console.log(`- id:${p.id} | ${p.name} | ${p.diseases.join(", ")}`);
    });
  }

  static findPatientView(data: TPatient | TPatient[] | null): void {
    if (!data || (Array.isArray(data) && data.length === 0)) {
      console.log("Pasien tidak ditemukan");
      return;
    }
    console.log(data);
  }
}

export default HospitalView;
