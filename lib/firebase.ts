// Firebase App is always available from the global scope.
declare const firebase: any;

// 1. 여기에 Firebase 콘솔에서 복사한 설정을 붙여넣으세요.
// 1. Paste your Firebase config object here.
const firebaseConfig = {
  apiKey: "AIzaSyDpQZwOqW4OZXCNyJslcq7RmFQSMFZiBSQ",
  authDomain: "pdf-teach.firebaseapp.com",
  projectId: "pdf-teach",
  storageBucket: "pdf-teach.firebasestorage.app",
  messagingSenderId: "300169321832",
  appId: "1:300169321832:web:18bb6b7aeca649d9100add",
  measurementId: "G-3DLTTKD7MD"
};

// Initialize Firebase
let app;
if (!firebase.apps.length) {
  app = firebase.initializeApp(firebaseConfig);
} else {
  app = firebase.app(); 
}

// Initialize Cloud Firestore and get a reference to the service
const db = firebase.firestore();
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

export { db, auth, googleProvider };