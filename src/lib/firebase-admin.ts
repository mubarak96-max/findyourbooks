import * as admin from 'firebase-admin';

// Initialize Firebase Admin recursively
if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    
    if (privateKey && privateKey !== 'your_private_key_here' && clientEmail && clientEmail !== 'your_client_email_here') {
      const formattedKey = privateKey.includes('\\n') 
        ? privateKey.replace(/\\n/g, '\n') 
        : privateKey;

      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
          clientEmail: clientEmail,
          privateKey: formattedKey,
        }),
        storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
      });
    } else {
      console.warn("⚠️ Firebase Admin credentials missing or incomplete.");
    }
  } catch (error) {
    console.error('Firebase admin initialization error:', error);
  }
}

// Export adminDb with a proxy to prevent crashes if not initialized
export const adminDb = new Proxy({} as admin.firestore.Firestore, {
  get(target, prop) {
    if (!admin.apps.length) {
      console.warn(`⚠️ Accessing adminDb.${String(prop)} while uninitialized.`);
      return () => ({
        collection: () => ({
          doc: () => ({
            get: async () => ({ exists: false, data: () => ({}) }),
            set: async () => ({}),
            update: async () => ({}),
            delete: async () => ({}),
          }),
          where: () => ({
            limit: () => ({
              get: async () => ({ empty: true, docs: [] }),
            }),
            get: async () => ({ empty: true, docs: [] }),
          }),
          limit: () => ({
            get: async () => ({ empty: true, docs: [] }),
          }),
          orderBy: () => ({
            get: async () => ({ empty: true, docs: [] }),
          }),
          get: async () => ({ empty: true, docs: [] }),
        }),
      });
    }
    return admin.firestore()[prop as keyof admin.firestore.Firestore];
  }
});

export function getAdminStorage() {
  if (!admin.apps.length) return null;
  return admin.storage();
}
