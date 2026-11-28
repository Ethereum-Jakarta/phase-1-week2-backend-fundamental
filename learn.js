const os = require('os');

console.log("Current User: " + os.userInfo().username);
console.log("Operating System: " + os.type());
console.log("Free Memory: " + os.freemem() / 1024 / 1024 / 1024 + " GB");
console.log("Total Memory: " + os.totalmem() / 1024 / 1024 / 1024 + " GB");
console.log("Uptime: " + os.uptime() + " seconds");
console.log("CPU" + JSON.stringify(os.cpus(), null, 2));

// parsing json
const jsonString = '{"name":"Alice","age":30,"city":"Wonderland"}';
try {
  const user = JSON.parse(jsonString);
    console.log("User Name: " + user.name);
} catch (error) {
  console.error("Error parsing JSON:", error);
}

const jsonObject = JSON.parse(jsonString);
console.log(jsonObject.name); // Output: Alice

// creating JSON:
const person = {
    name: "Bob",
    age: 25,
    city: "Builderland"
};

const personJson = JSON.stringify(person);
console.log(personJson); // Output: JSON string representation of the person object

// read and wrtite file JSON
// write JSON file
const personData = {
    name: "Charlie",
    age: 28,
    city: "Chocolate Factory"
};

const fs = require('fs');
fs.writeFile('personData.json', JSON.stringify(personData), (err) => {
    if (err) {
        console.error("Error writing file:", err);
        return;
    }
    console.log("File written successfully", personData);

});

// read JSON file
console.log(' ');
console.log(' Reading JSON file...');
fs.readFile('personData.json', 'utf8', (err, data) => {
    if (err) {
        console.error("Error reading file:", err);
        return;
    }
    
    const objectJSON = JSON.parse(data);
    console.log("Parsed JSON data:", objectJSON);
    console.log("Name from JSON file:", objectJSON.name);
    }
);


console.log(' ');
console.log('--- Hospital Interface ---');
let date = new Date();
          let yy = String(date.getFullYear()).slice(-2);
          let mm = String(date.getMonth() + 1).padStart(2, '0');
          let dd = String(date.getDate()).padStart(2, '0');
          let newID = `${yy}-${mm}-${dd}-${ + 1}`;
          console.log("Generated ID inside generateID:", newID); //debugging

          