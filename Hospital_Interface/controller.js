/*
file controller inilah yang akan kalian handle logic logic dari command yang di berikan, 
jika command register maka kalian akan melakukan logic insert data ke model. 
model ini wajib beruba class instance jadi seakan akan data ini mempunya schema. 
kalian tidak boleh mengubah JSON langsung di dalam controller. 
wajib lewat model.
*/
let Patient = require("./patient");
let Employee = require("./employee");
let HospitalView = require("./view");

class HospitalController {
    static async register(username, password, role) {
        try {
            if (role !== "admin" && role !== "dokter") {
                //throw new Error("Role must be either 'admin' or 'dokter'");
                HospitalView.ErrorRole();
                return;
            }
            const user = await Employee.register(username, password, role);
            HospitalView.registerView(user);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    // lanjutkan command yang lain
    static async login(name, password) {
        try {
            const user = await new Promise((resolve, reject) => {
                Employee.login(name, password, (err, user) => {
                    if (err) reject(err);
                    else resolve(user);
                });
            });
            HospitalView.loginView(user);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static async logout() {
        try {
            const user = await new Promise((resolve, reject) => {
           Employee.logout().then(user => resolve(user)).catch(err => reject(err));
            });
            HospitalView.logoutView(user);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static async addPatient(name, diseases) {
        try {
            // if no one is logging in, throw error
            const currentUser = await Employee.getCurrentUser();
            if (!currentUser) {
                return HospitalView.NoUserLoggedIn();
            }
            Patient.addPatient(name, diseases);
            HospitalView.addPatientView(name);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static async updatePatient(id, diseases) {
        try {
            const currentUser = await Employee.getCurrentUser();
            if (!currentUser) {
                return HospitalView.NoUserLoggedIn();
            }
            Patient.updatePatient(id, diseases)
            HospitalView.updatePatientView(id);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static async deletePatient(id) {
        try {
            const currentUser = await Employee.getCurrentUser();
            if (!currentUser) {
                return HospitalView.NoUserLoggedIn();
            }
            Patient.deletePatient(id);
            HospitalView.deletePatientView(id);
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static async show(type) {
        try {
            // only admin can show data
            const currentUser = await Employee.getCurrentUser();
            if (!currentUser) {
                return HospitalView.NoUserLoggedIn();
            }
            if (currentUser.position !== "admin") {
                return HospitalView.onlyAdminView();
            }
            if (type === "employee") {
                const employees = await Employee.findAll();
                HospitalView.showEmployeeView(employees);
            } else if (type === "patient") {
                const patients = await Patient.findAll();
                HospitalView.showPatientView(patients);
            } else {
                throw new Error("Invalid type. Use 'employee' or 'patient'.");
            }
        } catch (err) {
            HospitalView.ErrorView(err);
        }   
    }

    static async findPatientBy(criteria, value) {
        try {
            const currentUser = await Employee.getCurrentUser();
            if (!currentUser) {
                return HospitalView.NoUserLoggedIn();
            }
            const patients = await Patient.findAll();
            let foundPatient;
            if (criteria === "name") {
                foundPatient = patients.find(patient => patient.name === value);
            } else if (criteria === "id") {
                foundPatient = patients.find(patient => patient.id === value);
            } else {
                throw new Error("Invalid criteria. Use 'name' or 'id'.");
            }
            if (foundPatient) {
                HospitalView.findPatientView(foundPatient);
            } else {
                throw new Error("Patient not found.");
            }
        } catch (err) {
            HospitalView.ErrorView(err);
        }
    }

    static help() {
        HospitalView.help();
    }

}

module.exports = HospitalController;