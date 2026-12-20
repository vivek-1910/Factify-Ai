import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { auth } from "../services/firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "expo-router";
import { Text, View } from "react-native";

export default function Layout() {
  const [loading, setLoading] = useState();
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      console.log("Auth state changed", user);

      if (user) {
        console.log("User is logged in", user);
        setUser(user); 
        router.replace("/homescreen");
      } else {
        console.log("No user logged in");
        setUser(null);
        router.replace("/login"); 
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const Logout = ({ navigation }) => {
    const handleLogout = async () => {
      await signOut(auth);
      navigation.replace("login/loginpage");
    };
  
    return <Button title="Logout" onPress={handleLogout} />;
  };


  if (loading) {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Screen name="homescreen/index" options={{ headerShown: false }} />
      <Stack.Screen name="login/index" options={{ headerShown: false }} />
      <Stack.Screen name="login/login" options={{ headerShown: false }} />
      <Stack.Screen name="login/signup" options={{ headerShown: false }} />
    </Stack>
  );
}
