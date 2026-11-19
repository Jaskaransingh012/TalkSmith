
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "talksmith-965e8.firebaseapp.com",
  projectId: "talksmith-965e8",
  storageBucket: "talksmith-965e8.firebasestorage.app",
  messagingSenderId: "801875381621",
  appId: "1:801875381621:web:5b1933441beb9439a3d73c",
  measurementId: "G-DEH236XZBL"
};


const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth , provider}
