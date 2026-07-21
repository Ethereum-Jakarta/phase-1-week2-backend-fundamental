type TUser = {
  id: number;
  username: string;
};

const users = [
  { id: 1, username: "john_doe" },
  { id: 2, username: "jane_smith" },
  { id: 3, username: "alice" },
];

// Implementasi Callback
function getUserDataCallback(userId: number, callback: (user: TUser) => void) {
  const user = users.find((u) => u.id === userId);
  if (!user) {
    throw new Error(`User with id ${userId} not found`);
  }
  callback(user);
}

// Implementasi Promise
function getUserDataPromise(userId: number): Promise<TUser> {
  return new Promise((resolve, reject) => {
    const user = users.find((u) => u.id === userId);
    if (!user) {
      reject(new Error(`User with id ${userId} not found`));
      return;
    }
    resolve(user);
  });
}

// Implementasi Async/Await
async function getUserDataAsync(userId: number): Promise<TUser> {
  const user = users.find((u) => u.id === userId);
  if (!user) {
    throw new Error(`User with id ${userId} not found`);
  }
  return user;
}

// Test Case Callback
getUserDataCallback(1, (user: TUser) => {
  console.log("Callback Result:", user);
  // Output: Callback Result: { id: 1, username: 'john_doe' }
});

// Test Case Promise
getUserDataPromise(2)
  .then((user: TUser) => {
    console.log("Promise Result:", user);
    // Output: Promise Result: { id: 2, username: 'jane_smith' }
  })
  .catch((error: unknown) => {
    console.error(error);
  });

// Test Case Async/Await
(async () => {
  const user = await getUserDataAsync(3);
  console.log("Async/Await Result:", user);
  // Output: Async/Await Result: { id: 3, username: 'alice' }
})();
