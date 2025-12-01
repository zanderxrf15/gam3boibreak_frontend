import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { faker } from '@faker-js/faker';

// config from App.jsx
const firebaseConfig = {
  apiKey: "AIzaSyBwv0fOUHtn3jBYYsYDflOUp_j3vBhXzYo",
  authDomain: "game-dev-74096.firebaseapp.com",
  projectId: "game-dev-74096",
  storageBucket: "game-dev-74096.appspot.com",
  messagingSenderId: "466799936084",
  appId: "1:466799936084:web:21ac1691899e245697a3c1"
};

// App ID
const APP_ID = "game-dev-74096";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const categories = ['work', 'academic', 'mentalHealth'];

const seedDatabase = async () => {
  console.log("🌱 Start seeding data...");

  // The specific path used in SelfHelpModules.jsx
  // "artifacts" -> {APP_ID} -> "public" -> "data" -> "selfHelpModules"
  const targetCollection = collection(db, "artifacts", APP_ID, "public", "data", "selfHelpModules");

  console.log(`📍 Target Collection: artifacts/${APP_ID}/public/data/selfHelpModules`);

  // Generate 12 dummy modules
  for (let i = 0; i < 30; i++) {
    const randomCategory = categories[Math.floor(Math.random() * categories.length)];
    
    const fakeModule = {
      title: faker.company.catchPhrase(), 
      description: faker.lorem.paragraph(), 
      category: randomCategory,
      createdAt: new Date().toISOString(),
      // Adding a random 'icon' type if you want to support dynamic icons later
      // iconType: ['briefcase', 'book', 'brain'][Math.floor(Math.random() * 3)] 
    };

    try {
      await addDoc(targetCollection, fakeModule);
      console.log(`✅ Added: "${fakeModule.title}" [${fakeModule.category}]`);
    } catch (e) {
      console.error("❌ Error adding document: ", e);
    }
  }

  console.log("✨ Done! Refresh your page to see the modules.");
  process.exit();
};

seedDatabase();