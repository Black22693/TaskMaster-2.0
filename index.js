const fs = require("fs");
const path = require("path");
const filePath = path.join(__dirname, "data", "tasks.json");
const readline = require("readline");
const allowedStatuses = ["Pending", "In Progress", "Completed"];
const allowedPriorities = ["Low", "Medium", "High"];
const { loadTasks, saveTasks } = require("./utils/taskStorage");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function showMenu() {
  console.log("\n========== TASKMASTER ==========");
  console.log("1. Create Task");
  console.log("2. View All Tasks");
  console.log("3. Update Task");
  console.log("4. Delete Task");
  console.log("5. Search Task");
  console.log("6. Search Status");
  console.log("7. Task Statistic");
  console.log("8. Exit");
  console.log("================================");
rl.question("Enter your choice: ", (choice) => {
  switch (choice) {
    case "1":
      createTask();
      break;

    case "2":
      viewTasks();
      break;

    case "3":
      updateTask();
      break;

    case "4":
      deleteTask();
      break;

    case "5":
      searchTasks();
      break;

    case "6":
      searchStatus();
      break;

    case "7":
      taskStatistic();
      break;

    case "8":
      rl.close();
      break;

    default:
      console.log("Invalid choice");
      showMenu();
  }
});
}

function askDueDate(callback) {
  rl.question(`Enter due date: `, (date) => {
    if (date.trim() === "") {
      callback("");
      return;
    }
    const dateObject = new Date(date);
    if(!isNaN(dateObject.getTime()) && date.trim() === dateObject.toISOString().slice(0, 10)) {
      callback(date);
      return;
    } else {
      console.log("Invalid input please try again.");
      askDueDate(callback);
      return;
    }
  });
}

function createTask() {
  rl.question("Enter task title: ", (title) => {
    if (title.trim() === "") {
      console.log("Title cannot be empty");
      createTask();
      return;
    }

    rl.question("Enter task description: ", (description) => {
      function askPriority() {
        rl.question("Enter task priority: ", (taskPriority) => {
          const normalizedPriority = allowedPriorities.find(
            (priority) =>
              priority.toLowerCase() === taskPriority.trim().toLowerCase(),
          );

          if (normalizedPriority === undefined) {
            console.log("Invalid priority. Try again.");
            askPriority();
            return;
          }

          function askStatus() {
            rl.question("Enter task status: ", (taskStatus) => {
              const normalizedStatus = allowedStatuses.find(
                (status) =>
                  status.toLowerCase() === taskStatus.trim().toLowerCase(),
              );

              if (normalizedStatus === undefined) {
                console.log("Invalid status. Try again.");
                askStatus();
                return;
              }

              askDueDate((dueDate) => {
                loadTasks((err, taskData) => {
                  if (err) {
                    console.error("Unable to load tasks:", err.message);
                    showMenu();
                    return;
                  }

                  const nextId =
                    taskData.tasks.length === 0
                      ? 1
                      : Math.max(...taskData.tasks.map((item) => item.id)) + 1;

                  const createdAt = new Date().toISOString();

                  taskData.tasks.push({
                    id: nextId,
                    title,
                    description,
                    priority: normalizedPriority,
                    status: normalizedStatus,
                    createdAt,
                    dueDate,
                  });

                  saveTasks(taskData, (err) => {
                    if (err) {
                      console.error("Unable to save tasks:", err.message);
                      showMenu();
                      return;
                    }

                    console.log("Successful");
                    showMenu();
                  });
                });
              });
            });
          }

          askStatus();
        });
      }

      askPriority();
    });
  });
}

function viewTasks() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }
    const tasks = taskData.tasks;
    if (tasks.length === 0) {
      console.log("No tasks found.");
    } else {
      console.log("\n========== ALL TASKS ==========\n");
      tasks.forEach((item) => {
        console.log("ID: ", item.id);
        console.log("Title: ", item.title);
        console.log("Description: ", item.description);
        console.log("Priority: ", item.priority);
        console.log("Status: ", item.status);
        console.log("Created AT: ", item.createdAt);
        console.log("Due Date: ", item.dueDate || "Not set");
        console.log("------------------------------");
      });
      console.log("Total Tasks:", tasks.length);
    }
    showMenu();
  });
}

function askUpdatedPriority(currentPriority, callback) {
  rl.question(
    `Enter new priority (${allowedPriorities.join("/")}) or press Enter to keep ${currentPriority}: `,
    (answer) => {
      if (answer.trim() === "") {
        callback(currentPriority);
        return;
      }

      const validPriority = allowedPriorities.find(
        (priority) => priority.toLowerCase() === answer.trim().toLowerCase(),
      );

      if (validPriority === undefined) {
        console.log("Invalid priority. Try again.");
        askUpdatedPriority(currentPriority, callback);
        return;
      }

      callback(validPriority);
    },
  );
}


function updateTask() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }

    const task = taskData;

    rl.question("Enter task ID to update: ", (answer) => {
      const taskId = Number(answer);

      if (!Number.isInteger(taskId) || taskId <= 0) {
        console.log("Invalid ID. Please enter a positive integer.");
        showMenu();
        return;
      }

      const foundTask = task.tasks.find((item) => item.id === taskId);

      if (foundTask === undefined) {
        console.log("Task not found");
        showMenu();
        return;
      }

      rl.question("Enter new task title: ", (newTitle) => {
        if (newTitle.trim() !== "") {
          foundTask.title = newTitle;
        }

        rl.question("Enter new task description: ", (newDescription) => {
          if (newDescription.trim() !== "") {
            foundTask.description = newDescription;
          }

          function saveUpdatedTask() {
            saveTasks(task, (err) => {
              if (err) {
                console.error("Unable to save tasks:", err.message);
                showMenu();
                return;
              }

              console.log("Successful");
              showMenu();
            });
          }

          function askNewStatus() {
            rl.question(
              "Enter new task status (Pending/In Progress/Completed): ",
              (newStatus) => {
                if (newStatus.trim() === "") {
                  askUpdatedDueDate();
                } else if (
                  allowedStatuses.some(
                    (status) =>
                      status.toLowerCase() === newStatus.trim().toLowerCase(),
                  )
                ) {
                  foundTask.status = allowedStatuses.find(
                    (status) =>
                      status.toLowerCase() === newStatus.trim().toLowerCase(),
                  );

                  askUpdatedDueDate();
                } else {
                  console.log("Invalid status. Please try again.");
                  askNewStatus();
                }
              },
            );
          }

          function askUpdatedDueDate() {
            askDueDate((newDueDate) => {
              if (newDueDate !== "") {
                foundTask.dueDate = newDueDate;
              }

              saveUpdatedTask();
            });
          }

          askUpdatedPriority(foundTask.priority, (updatedPriority) => {
            foundTask.priority = updatedPriority;
            askNewStatus();
          });
        });
      });
    });
  });
}



function deleteTask() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }

    const task = taskData;

    rl.question("Enter Task ID to Delete: ", (answer) => {
      const taskId = Number(answer);

      if (!Number.isInteger(taskId) || taskId <= 0) {
        console.log("Invalid ID. Please enter a positive integer.");
        showMenu();
        return;
      }

      const foundTask = task.tasks.find((item) => item.id === taskId);

      if (foundTask === undefined) {
        console.log("Task not found");
        showMenu();
        return;
      }

      console.log(foundTask);

      function askConfirmation() {
        rl.question(
          "Are you Sure you want to delete this task: (Y/N)",
          (answer) => {
            answer = answer.trim().toUpperCase();

            if (answer !== "Y" && answer !== "N") {
              console.log("Please Enter Y or N");
              askConfirmation();
              return;
            }

            if (answer === "N") {
              console.log("Deletion Cancelled");
              showMenu();
              return;
            }

            const updatedTasks = task.tasks.filter(
              (item) => item.id !== foundTask.id,
            );

            task.tasks = updatedTasks;

            saveTasks(task, (err) => {
              if (err) {
                console.error("Unable to save tasks:", err.message);
                showMenu();
                return;
              }

              console.log("Task Deleted");
              showMenu();
            });
          },
        );
      }

      askConfirmation();
    });
  });
}


function searchTasks() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }

    const tasks = taskData.tasks;

    rl.question("Enter task title to search: ", (answer) => {
      if (answer.trim() === "") {
        console.log("Please enter a search title.");
        showMenu();
        return;
      }

      const foundTask = tasks.filter((item) => {
        return item.title.toLowerCase().includes(answer.trim().toLowerCase());
      });

      if (foundTask.length === 0) {
        console.log("No matching tasks found.");
        showMenu();
        return;
      }

      foundTask.forEach((item) => {
        console.log("------------------------------");
        console.log("ID:", item.id);
        console.log("Title:", item.title);
        console.log("Description:", item.description);
        console.log("Priority:", item.priority);
        console.log("Status:", item.status);
        console.log("Created At:", item.createdAt);
        console.log("Due Date:", item.dueDate || "Not set");
      });

      console.log("------------------------------");
      console.log("Matching Tasks:", foundTask.length);
      showMenu();
    });
  });
}

function searchStatus() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }
    const tasks = taskData.tasks;
    rl.question("Enter task status to search: ", (answer) => {
      if (answer.trim() === "") {
        console.log("Please enter a search status.");
        showMenu();
        return;
      }
      if (
        !allowedStatuses.some(
          (status) => status.toLowerCase() === answer.trim().toLowerCase(),
        )
      ) {
        console.log("Please enter a valid status: ", allowedStatuses);
        showMenu();
        return;
      } else {
        const searchStatus = allowedStatuses.find(
          (status) => status.toLowerCase() === answer.trim().toLowerCase(),
        );
        const foundTask = tasks.filter((item) => {
          return item.status === searchStatus;
        });
        if (foundTask.length === 0) {
          console.log("No matching tasks found.");
          showMenu();
          return;
        } else {
          foundTask.forEach((item) => {
            console.log("------------------------------");
            console.log("ID:", item.id);
            console.log("Title:", item.title);
            console.log("Description:", item.description);
            console.log("Priority:", item.priority);
            console.log("Status:", item.status);
            console.log("Created At:", item.createdAt);
            console.log("Due Date:", item.dueDate || "Not set");
          });
          console.log("------------------------------");
          console.log("Matching Tasks:", foundTask.length);
          showMenu();
        }
      }
    });
  });
}

function taskStatistic() {
  loadTasks((err, taskData) => {
    if (err) {
      console.error("Unable to load tasks:", err.message);
      showMenu();
      return;
    }
    const tasks = taskData.tasks;
    const totalTasks = tasks.length;
    const completedTask = tasks.filter((item) => {
      return item.status === "Completed";
    });
    const completedCount = completedTask.length;
    const completionPercentage = totalTasks === 0 ? 0 : (completedCount / totalTasks) * 100;
    const pendingTask = tasks.filter((item) => {
      return item.status === "Pending";
    });
    const pendingCount = pendingTask.length;
    const pendingPercentage = totalTasks === 0 ? 0 : (pendingCount / totalTasks) * 100;
    const inProgresstask = tasks.filter((item) => {
      return item.status === "In Progress";
    });
    const progressCount = inProgresstask.length;
    const progressPercentage = totalTasks === 0 ? 0 : (progressCount / totalTasks) * 100;
    console.log("\n========== TASK STATISTICS ==========");
    console.log("Total Tasks:", totalTasks);
    console.log("-------------------------------------");
    console.log(
      "Completed:",
      completedCount,
      `(${completionPercentage.toFixed(2)}%)`,
    );
    console.log("Pending:", pendingCount, `(${pendingPercentage.toFixed(2)}%)`);
    console.log(
      "In Progress:",
      progressCount,
      `(${progressPercentage.toFixed(2)}%)`,
    );
    console.log("=====================================");
    showMenu();
  });
}
showMenu();