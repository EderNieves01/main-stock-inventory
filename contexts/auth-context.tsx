"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  type User as FirebaseUser,
} from "firebase/auth"
import { doc, setDoc, getDoc } from "firebase/firestore"
import { auth, db } from "@/lib/firebase"
import type { User } from "@/lib/types"

interface AuthContextType {
  user: User | null
  firebaseUser: FirebaseUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (
    email: string,
    password: string,
    name: string,
    businessName: string
  ) => Promise<{ success: boolean; error?: string }>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        setFirebaseUser(fbUser)
        try {
          // Fetch user profile from Firestore
          const userDoc = await getDoc(doc(db, "users", fbUser.uid))
          if (userDoc.exists()) {
            setUser({
              id: fbUser.uid,
              email: fbUser.email || "",
              name: userDoc.data().name || fbUser.displayName || "",
              businessName: userDoc.data().businessName || "",
              createdAt: userDoc.data().createdAt || new Date().toISOString(),
            })
          } else {
            // User exists in Auth but not in Firestore, create profile
            const newUser: User = {
              id: fbUser.uid,
              email: fbUser.email || "",
              name: fbUser.displayName || "",
              businessName: "",
              createdAt: new Date().toISOString(),
            }
            await setDoc(doc(db, "users", fbUser.uid), newUser)
            setUser(newUser)
          }
        } catch (error) {
          console.error("Error fetching user profile:", error)
          // Still set user with basic info from Firebase Auth
          setUser({
            id: fbUser.uid,
            email: fbUser.email || "",
            name: fbUser.displayName || "",
            businessName: "",
            createdAt: new Date().toISOString(),
          })
        }
      } else {
        setFirebaseUser(null)
        setUser(null)
      }
      setIsLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { success: true }
    } catch (error: unknown) {
      const firebaseError = error as { code?: string; message?: string }
      let errorMessage = "Error al iniciar sesion"
      
      switch (firebaseError.code) {
        case "auth/user-not-found":
          errorMessage = "No existe una cuenta con este correo"
          break
        case "auth/wrong-password":
          errorMessage = "Contrasena incorrecta"
          break
        case "auth/invalid-email":
          errorMessage = "Correo electronico invalido"
          break
        case "auth/too-many-requests":
          errorMessage = "Demasiados intentos. Intenta mas tarde"
          break
        case "auth/invalid-credential":
          errorMessage = "Credenciales invalidas"
          break
      }
      
      return { success: false, error: errorMessage }
    }
  }

  const register = async (
    email: string,
    password: string,
    name: string,
    businessName: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      const fbUser = userCredential.user
      
      // Update display name
      await updateProfile(fbUser, { displayName: name })
      
      // Create user profile in Firestore
      const newUser: User = {
        id: fbUser.uid,
        email: fbUser.email || email,
        name,
        businessName,
        createdAt: new Date().toISOString(),
      }
      
      await setDoc(doc(db, "users", fbUser.uid), newUser)
      setUser(newUser)
      
      return { success: true }
    } catch (error: unknown) {
      const firebaseError = error as { code?: string; message?: string }
      let errorMessage = "Error al registrar"
      
      switch (firebaseError.code) {
        case "auth/email-already-in-use":
          errorMessage = "Ya existe una cuenta con este correo"
          break
        case "auth/invalid-email":
          errorMessage = "Correo electronico invalido"
          break
        case "auth/weak-password":
          errorMessage = "La contrasena debe tener al menos 6 caracteres"
          break
      }
      
      return { success: false, error: errorMessage }
    }
  }

  const logout = async () => {
    try {
      await signOut(auth)
      setUser(null)
      setFirebaseUser(null)
    } catch (error) {
      console.error("Error signing out:", error)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, firebaseUser, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
