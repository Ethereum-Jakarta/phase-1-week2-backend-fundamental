import HospitalController from "./controller";
import type { TRole } from "./types";

let command: string = process.argv[2]!;
let argument: string[] = process.argv.slice(3);

switch (command) {
  case "register":
    HospitalController.register(
      argument[0]!,
      argument[1]!,
      argument[2] as TRole,
    );
    break;

  case "login":
    HospitalController.login(argument[0]!, argument[1]!);
    break;

  case "logout":
    HospitalController.logout();
    break;

  case "addPatient":
    HospitalController.addPatient(
      argument[0]!,
      argument[1]!,
      argument.slice(2),
    );
    break;

  case "updatePatient":
    HospitalController.updatePatient(
      argument[0]!,
      argument[1]!,
      argument.slice(2),
    );
    break;

  case "deletePatient":
    HospitalController.deletePatient(argument[0]!);
    break;

  case "show":
    HospitalController.show(argument[0]!);
    break;

  case "findPatientBy:":
    HospitalController.findPatientBy(argument[0]!, argument[1]!);
    break;

  default:
    HospitalController.help();
    break;
}
