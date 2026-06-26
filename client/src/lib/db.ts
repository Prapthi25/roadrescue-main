import { 
  collection, 
  addDoc, 
  updateDoc, 
  doc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  orderBy,
  getDocs
} from "firebase/firestore";
import { db } from "./firebase";

export interface RescueRequest {
  id?: string;
  driverId: string;
  driverName: string;
  driverPhone: string;
  vehicleDetails: string;
  problemDescription: string;
  status: "pending" | "accepted" | "completed" | "cancelled";
  mechanicId: string | null;
  mechanicName?: string | null;
  createdAt: any;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

const REQUESTS_COLLECTION = "requests";

// Create a new rescue request
export const createRescueRequest = async (requestData: Omit<RescueRequest, "id" | "createdAt" | "status" | "mechanicId">) => {
  try {
    const docRef = await addDoc(collection(db, REQUESTS_COLLECTION), {
      ...requestData,
      status: "pending",
      mechanicId: null,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating rescue request:", error);
    throw error;
  }
};

// Accept a rescue request (for mechanics)
export const acceptRescueRequest = async (requestId: string, mechanicId: string, mechanicName: string) => {
  try {
    const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
    await updateDoc(requestRef, {
      mechanicId,
      mechanicName,
      status: "accepted",
    });
  } catch (error) {
    console.error("Error accepting rescue request:", error);
    throw error;
  }
};

// Complete a request
export const completeRescueRequest = async (requestId: string) => {
  try {
    const requestRef = doc(db, REQUESTS_COLLECTION, requestId);
    await updateDoc(requestRef, {
      status: "completed",
    });
  } catch (error) {
    console.error("Error completing rescue request:", error);
    throw error;
  }
};

// Listen to self requests (for drivers)
export const subscribeToMyRequests = (userId: string, callback: (requests: RescueRequest[]) => void) => {
  const q = query(
    collection(db, REQUESTS_COLLECTION),
    where("driverId", "==", userId)
  );

  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as RescueRequest[];
    callback(requests);
  });
};

// Listen to all pending requests (for mechanics)
export const subscribeToPendingRequests = (callback: (requests: RescueRequest[]) => void) => {
  const q = query(
    collection(db, REQUESTS_COLLECTION),
    where("status", "==", "pending")
  );

  return onSnapshot(q, (snapshot) => {
    const requests = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as RescueRequest[];
    callback(requests);
  });
};

// --- CHAT SYSTEM ---

export interface ChatMessage {
  id?: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: any;
}

// Send a message
export const sendMessage = async (requestId: string, senderId: string, senderName: string, text: string) => {
  try {
    const messagesRef = collection(db, REQUESTS_COLLECTION, requestId, "messages");
    await addDoc(messagesRef, {
      senderId,
      senderName,
      text,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error sending message:", error);
    throw error;
  }
};

// Subscribe to messages
export const subscribeToMessages = (requestId: string, callback: (messages: ChatMessage[]) => void) => {
  const q = query(
    collection(db, REQUESTS_COLLECTION, requestId, "messages"),
    orderBy("createdAt", "asc")
  );

  return onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as ChatMessage[];
    callback(messages);
  });
};

