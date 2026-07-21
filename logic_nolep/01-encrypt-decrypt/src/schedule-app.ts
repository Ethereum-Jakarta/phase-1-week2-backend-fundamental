import moment from "moment";

export function scheduleTask() {
  console.log(
    "Scheduled task for:",
    moment().add(1, "hour").format("YYYY-MM-DD HH:mm:ss"),
  );
}
