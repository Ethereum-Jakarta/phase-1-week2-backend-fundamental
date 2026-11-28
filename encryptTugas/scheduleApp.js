const moment = require('moment');

function scheduleTask() {
  //code
  const now = moment().add(3, 'days');
  return now.format('DD-MMM-YYYY HH:mm:ss');
}
console.log('Scheduled task for:', scheduleTask());
module.exports = { scheduleTask };