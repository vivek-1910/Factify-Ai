// useUserData.js
import { useState, useEffect } from "react";
import { firestore, auth } from "../../services/firebaseConfig.js";
import { doc, getDoc } from "firebase/firestore";

const useUserData = () => {
  const [userData, setUserData] = useState(null);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        // Fetch user data from Firestore using the user's UID
        const userRef = doc(firestore, "users", user.uid);  // Assuming your Firestore collection is "users/{uid}"
        const docSnap = await getDoc(userRef);
        if (docSnap.exists()) {
          // Access the data (age, gender, nickname)
          setUserData(docSnap.data());  // { age, gender, nickname }
        }
      }
    };

    fetchUserData();
  }, [user]);

  return userData;  
};

export default useUserData;
