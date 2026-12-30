// To play together in one shared world, paste your Firebase web app config here.
// Leave it as null to play solo (your progress stays on this phone only).
// Setup steps are in README.md.
//
// Example:
// export const FIREBASE_CONFIG = {
//   apiKey: "....",
//   authDomain: "your-project.firebaseapp.com",
//   databaseURL: "https://your-project-default-rtdb.europe-west1.firebasedatabase.app",
//   projectId: "your-project",
//   appId: "....",
// };

export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyC_DdMne2egXld9FuVtylWGaaDOQV_1wb4",
  authDomain: "bird-teams.firebaseapp.com",
  databaseURL: "https://bird-teams-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "bird-teams",
  storageBucket: "bird-teams.firebasestorage.app",
  messagingSenderId: "292096388281",
  appId: "1:292096388281:web:6546a0b1af1577656fbf68",
};

// Is the game being tested? Turns on the Feedback page, the welcome card, error reports and the rest of js/tester.js.
export const TESTING = true;

// Player IDs (shown in Settings, under "Your player ID") of the accounts that get the test switches
// (test walk, fast time, rich mode, unlimited resources, free camera) in the shared world. They can also read what testers
// send, on inbox.html: the same IDs are in database.rules.json, so change both together.
export const ADMIN_IDS = [
  'xjBsc4xQOMRMwFrmdoVH9vIHKdy2', // Thomas
  'rMSVdREgzaQb5oDSVFLOnJCXF9C3',
  'Pf94uiM1beaYtwCItb8iy3SpW5y2',
];
