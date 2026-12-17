import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth } from "../config/firebaseConfig";
import {Alert} from 'react-native';

async function register (email, password) {
    try {
        await createUserWithEmailAndPassword(auth, email, password);
    } catch (e) {
        if (e.code === 'auth/email-already-in-use') {
            Alert.alert('This email is already in use');
        } else if (e.code === 'auth/weak-password') {
            Alert.alert('Password is too weak');
        } else {
            Alert.alert('Registration failed');
        }
    }
}

async function login(email, password) {
    try {
        await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
        Alert.alert('Invalid email or password');
    }
}

async function logout () {
    try {
        await signOut(auth);
    } catch (e) {
        Alert.alert('Logout failed');
    }
}

export {register, login, logout};