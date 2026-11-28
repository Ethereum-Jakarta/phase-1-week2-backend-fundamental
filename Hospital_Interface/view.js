const Employee = require("./employee");

class HospitalView {
    static registerView(objArr) {
        console.log(`save data success {"username":${objArr.emp.username},"password":${objArr.emp.password},"role":${objArr.emp.position}. Total employee : ${objArr.total}`)
    }
    
    static ErrorRole() {
        throw new Error("Role must be either 'admin' or 'dokter'");
    }

    // lanjutkan method lain
    static ErrorView(err) {
        console.log("Error: " + err.message);
    }

    static loginView(user) {
        console.log(`Welcome, ${user.username}, you have successfully logged in as ${user.position}.`);
    }

    static logoutView(user) {
        console.log(`Goodbye, ${user.username}, you have successfully logged out.`);
    }

    //error no user logged in
    static NoUserLoggedIn() {
        console.log("Error: No user is currently logged in. Please login first.");
    }

    static addPatientView(name) {
        console.log(`Patient ${name} has been successfully added.`);
    }

    static updatePatientView(name) {
        console.log(`Patient ${name} has been successfully updated.`);
    }

    static deletePatientView(name) {
        console.log(`Patient ${name} has been successfully deleted.`);
    }

    static showEmployeeView(employees) {
        console.log("Employee List:");
        employees.forEach(emp => {
            console.log(`- Username: ${emp.username}, Role: ${emp.position}`);
        });
    }

    static showPatientView(patients) {
        console.log("Patient List:");
        patients.forEach(patient => {
            console.log(`- ID: ${patient.id}, Name: ${patient.name}, Diseases: ${patient.diseases.join(", ")}`);
        });
    }
    
    static onlyAdminView() {
        console.log("Error: Only admin can perform this action.");
    }

    static findPatientView(patient) {
        console.log(`Patient Found: ID: ${patient.id}, Name: ${patient.name}, Diseases: ${patient.diseases.join(", ")}`);
    }

    static help() {
        console.log(`        HOSPITAL INTERFACE COMMAND
        > node index.js register <username> <password> <jabatan> 
        > node index.js login <username> <password>
        > node index.js addPatient <namaPasien> <penyakit1> <penyakit2> ....
        > node index.js updatePatient <id> <penyakit1> <penyakit2> ....
        > node index.js deletePatient <id>
        > node index.js logout
        > node index.js show <employee/patient> 
        > node index.js findPatientBy: <name/id> <namePatient/idPatient>
}
        `);
    }
}


module.exports = HospitalView;