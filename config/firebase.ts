import { initializeApp } from 'firebase/app';
import { getFirestore } from '@firebase/firestore';  // ← cambia esta línea

const firebaseConfig = {
  apiKey: "AIzaSyAbmxkItG6bbA4GbXLDxNIK6jCl7tHeNkE",
  projectId: "misuper-9042a",
  storageBucket: "misuper-9042a.firebasestorage.app",
  appId: "1:699103457452:android:4a396046df4aabbda8af09",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
