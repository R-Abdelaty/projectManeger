import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import { blankProject, type Project, type ProjectData } from "./types";

// The "general" Firebase project: a shared database for small personal projects.
// A web config like this is meant to be public; access is controlled by Firestore rules.
const firebaseConfig = {
  apiKey: "AIzaSyAlnRhhJp-gg87_DVv9l2ZYAPW9vREQ880",
  authDomain: "general-1a313.firebaseapp.com",
  projectId: "general-1a313",
  storageBucket: "general-1a313.firebasestorage.app",
  messagingSenderId: "36468131403",
  appId: "1:36468131403:web:cf98935074d9cf8ec96fce",
};

const app = initializeApp(firebaseConfig);

// Offline cache: the app works without internet and syncs when it's back.
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

// This app's own collection inside the shared database.
export const COLLECTION = "projectManeger";
const col = collection(db, COLLECTION);

const denied = (what: string) =>
  `Firestore didn't allow ${what} "${COLLECTION}". Its rules in the Firebase console need to allow it.`;

// ---------- Projects ----------
const fromDoc = (id: string, d: DocumentData): Project => ({
  ...blankProject(0),
  ...(d as Partial<ProjectData>),
  id,
});

export function watchProjects(
  onData: (projects: Project[]) => void,
  onError: (message: string) => void,
) {
  return onSnapshot(
    col,
    (snap) => {
      const list = snap.docs.map((d) => fromDoc(d.id, d.data()));
      list.sort((a, b) => a.order - b.order);
      onData(list);
    },
    (err) => onError(err.code === "permission-denied" ? denied("reading") : err.message),
  );
}

// Writes land in the local cache instantly and sync in the background,
// so the UI never waits on the network. Failures are reported, not awaited.
let reportError: (message: string) => void = console.error;
export const onWriteError = (fn: (message: string) => void) => { reportError = fn; };
function bg(p: Promise<unknown>) {
  p.catch((e) => reportError(e?.code === "permission-denied" ? denied("saving to") : e?.message ?? String(e)));
}

export function createProject(order: number) {
  const ref = doc(col);
  bg(setDoc(ref, { ...blankProject(order), createdAt: serverTimestamp() }));
  return ref.id;
}

export function saveProject(id: string, patch: Partial<ProjectData>) {
  bg(updateDoc(doc(col, id), { ...patch, updatedAt: serverTimestamp() }));
}

export function removeProject(id: string) {
  bg(deleteDoc(doc(col, id)));
}

// Puts a deleted project back with the same id (used by undo).
export function restoreProject(p: Project) {
  const { id, ...data } = p;
  bg(setDoc(doc(col, id), { ...data, updatedAt: serverTimestamp() }));
}

export function saveOrder(ids: string[]) {
  const batch = writeBatch(db);
  ids.forEach((id, i) => batch.update(doc(col, id), { order: i }));
  bg(batch.commit());
}
