const firebaseConfig = {
    apiKey: "AIzaSyDZGbBpcez7bS3TZAAxU34gVVh-Mhz5IuQ",
    authDomain: "pma-159.firebaseapp.com",
    projectId: "pma-159",
    storageBucket: "pma-159.firebasestorage.app",
    messagingSenderId: "738750306650",
    appId: "1:738750306650:web:bf696511c8ff3fcfa8bb63",
    measurementId: "G-L0S993J7W2"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize services
const auth = firebase.auth();
const db = firebase.firestore();

// 🔥 IMPORTANT: Google Auth Provider setup
const googleProvider = new firebase.auth.GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

// Make available globally
window.auth = auth;
window.db = db;
window.googleProvider = googleProvider;

console.log('✅ Firebase initialized');
console.log('🔑 Google Auth Ready');