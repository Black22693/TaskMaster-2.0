const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "..", "data", "tasks.json");
function loadTasks(callback) {
  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) {
      if (err.code === "ENOENT") {
        const taskData = { tasks: [] };
        saveTasks(taskData, (saveErr) => {
          if (saveErr) {
            callback(saveErr);
            return;
          }
          callback(null, taskData);
        });
        return;
      }
      callback(err);
      return;
    }
    let taskData;
    try {
      taskData = JSON.parse(data);
    } catch (error) {
      callback(error);
      return;
    }
    if (!Array.isArray(taskData.tasks)) {
      callback(new Error("Invalid task data structure"));
      return;
    }
    const allowedPriorities = ["Low", "Medium", "High"];
    const allowedStatuses = [
    "Pending",
    "In Progress",
    "Completed"
  ];
  const validTasks = taskData.tasks.every((task) => {
    return (
      task !== null &&
      typeof task === "object" &&
      !Array.isArray(task) &&
      Number.isInteger(task.id) &&
      task.id > 0 &&
      typeof task.title === "string" &&
      task.title.trim().length > 0 &&
      typeof task.priority === "string" &&
      allowedPriorities.includes(task.priority) &&
      typeof task.status === "string" &&
      allowedStatuses.includes(task.status) &&
      (
      typeof task.description === "undefined" ||
      typeof task.description === "string" ||
      typeof task.description === "number"
      )
    );
  });
  if (!validTasks) {
    callback(new Error("Invalid task record"));
    return;
  }
  const taskIds = taskData.tasks.map((task) => task.id);
  const hasUniqueIds = new Set(taskIds).size === taskIds.length;
  if (!hasUniqueIds) {
    callback(new Error("Duplicate task IDs found"));
    return;
  }  
    callback(null, taskData);
  });
}

function saveTasks(taskData, callback) {
  const jsonData = JSON.stringify(taskData, null, 2);
  fs.writeFile(filePath, jsonData, "utf-8", (err) => {
    if (err) {
      callback(err);
      return;
    }

    callback(null);
  });
}

module.exports = {
  loadTasks,
  saveTasks,
};
