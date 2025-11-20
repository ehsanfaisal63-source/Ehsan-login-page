"use server";

import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";

type ActionResponse = {
  success: boolean;
  message: string;
};

export async function saveUserToDb(userData: {
  userId: string;
  name: string;
  email: string;
}): Promise<ActionResponse> {
  const { userId, name, email } = userData;

  if (!userId || !name || !email) {
    return { success: false, message: "Missing user data." };
  }

  try {
    await set(ref(db, "users/" + userId), {
      name: name,
      email: email,
      uid: userId,
    });
    return { success: true, message: "User data saved." };
  } catch (error) {
    // In a real app, you might want a more sophisticated error reporting system
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    console.error("Error saving user to database:", errorMessage);
    return { success: false, message: "Failed to save user data." };
  }
}
