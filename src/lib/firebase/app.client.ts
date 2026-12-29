import { initializeApp } from "firebase/app";
import { firebaseConfig } from "./config";

if (!firebaseConfig) throw new Error("Falta la configuración de Firebase (docs/firebase.md).");

export const app = initializeApp(firebaseConfig);
