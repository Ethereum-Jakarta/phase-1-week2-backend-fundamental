const fs = require("fs").promises;

class Patient {
  constructor(id, name, diseases) {
    this.id = id;
    this.name = name;
    this.diseases = diseases; // array of diseases
  }

  static async generateID(cb) {
    try {
      const getData = await this.findAll()
      let ids = await getData.length; 
      // ID from yy-mm-dd-xxxx
      let date = new Date();
      let yy = String(date.getFullYear()).slice(-2);
      let mm = String(date.getMonth() + 1).padStart(2, '0');
      let dd = String(date.getDate()).padStart(2, '0');
      let newID = `${yy}${mm}${dd}${ids + 1}`;
      return newID;
    } catch (err) {
      return new Error("Generating id is failed")
    }
  }

 static async findAll(cb) {
    try {
      const data = await fs.readFile("./patient.json", "utf-8");
      return JSON.parse(data);
    } catch (err) {
      return [];
    }
  }

  static async save(data, cb) {
    await fs.writeFile("./patient.json", JSON.stringify(data, null, 2), cb);
  }

  static async addPatient(name, diseases, cb) {
    try {
      //const id = Date.now(); // generate unique ID based on timestamp
      const id = await this.generateID(cb)
      console.log("test yang jadi beneran ID", id);
      const patient = new Patient(id, name, diseases);
      const data = await this.findAll();
      data.push(patient);
      await this.save(data, cb);
    } catch (err) {
      cb(err);
    }
  }


  static async updatePatient(id, diseases, cb) {
    try {
      const data = await this.findAll();
      let patientIndex = await data.findIndex((patient) => patient.id == id);
      if (patientIndex === -1) {
        return new Error("Patient not found");
      }
      if (!data[patientIndex].diseases) {
        data[patientIndex].diseases = [];
      }
      
      let existingDiseases = data[patientIndex].diseases;
      let newDiseases = await diseases.filter(disease => !existingDiseases.includes(disease));
      data[patientIndex].diseases.push(...newDiseases);
      await this.save(data, cb);
    } catch (err) {
      cb(err);
    }
  }

  static async deletePatient(id, cb) {
    try {
      const data = await this.findAll();
      let patientIndex = await data.findIndex((patient) => patient.id == id);
        if (patientIndex === -1) {
          return cb(new Error("Patient not found"));
        } else {
          data.splice(patientIndex, 1);
          await this.save(data, cb);
        }
      } catch (err) {
        cb(err);
      }
  }

}

module.exports = Patient;