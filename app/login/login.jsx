import { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, CheckBox, StyleSheet, Alert, KeyboardAvoidingView, Platform, SafeAreaView, StatusBar } from "react-native";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword, onAuthStateChanged, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../services/firebaseConfig.js";
import AsyncStorage from "@react-native-async-storage/async-storage";




const LoginPage = () => {
  const router = useRouter();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const checkStoredUid = async () => {
      const storedUid = await AsyncStorage.getItem("uid");
      if (storedUid) {
        onAuthStateChanged(auth, (user) => {
          if (user && user.uid === storedUid) {
            router.replace("/main");
          } else {
            AsyncStorage.removeItem("uid");
          }
        });
      }
    };
    checkStoredUid();
  }, []);

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("User UID:", user.uid);

      if (rememberMe) {
        await AsyncStorage.setItem("uid", user.uid);
      } else {
        await AsyncStorage.removeItem("uid");
      }

      router.replace("/homescreen"); // Navigate to Main Page
    } catch (err) {
      setError(err.message);
      Alert.alert("Login Failed", err.message);
    }
  };
  const handleForgotPassword = async () => {
    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      alert("Password reset email sent. Check your inbox.");
    } catch (error) {
      console.error("Error sending reset email:", error);
      setError(error.message);
    }
  };

  return (

    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1, marginTop: Platform.OS === "android" ? StatusBar.currentHeight : 50, }}>
      <TouchableOpacity style={styles.backButton} onPress={() => router.replace("/login")}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <View style={styles.container}>


        <View style={styles.welcomeBox}>
          <Text style={styles.welcomeText}>Welcome Back</Text>
          <Text style={styles.loginSubText}>Login to your account</Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#888"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <View style={styles.passwordContainer}>
            <TextInput
              style={styles.passwordInput}
              placeholder="Password"
              placeholderTextColor="#888"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!passwordVisible}
            />
            <TouchableOpacity onPress={togglePasswordVisibility}>
              <Text style={styles.toggleText}>{passwordVisible ? "🙈" : "👁️"}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.options}>
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={styles.forgotPassword}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.logincontainer}>
          <View style={styles.loginbuttonview}>
            <TouchableOpacity
              style={styles.loginbuttonviewtouch}
              onPress={handleLogin}
            >
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.createonecontainer}>
            <View style={styles.createoneview}>
              <Text>Don't have an account?</Text>
              <TouchableOpacity onPress={() => router.replace("/login/signup")}>
                <Text style={styles.linkText}>Create One</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
        {/* <View style={styles.credcontainer}>
          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Log In</Text>
          </TouchableOpacity>

          <View style={styles.signupBox}>
            <Text>Don't have an account? </Text>
            <TouchableOpacity onPress={() => router.replace("/login/signup")}>
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View> */}

      </View>
      <StatusBar barStyle="dark-content" />
    </KeyboardAvoidingView>
  );
};

export default LoginPage;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",

    paddingHorizontal: 15,
    marginTop: 90,
    marginBottom: 50,
  },
  backButton: {
    position: "absolute",
    top: 30,
    left: 20,
  },
  backText: {
    fontSize: 18,
    color: "#FE6847",
  },
  welcomeBox: {
    marginTop: 100,
    alignItems: "center",
    flexGrow: 0,  // Prevents compression
    minHeight: 100,
  },
  welcomeText: {
    fontSize: 35,
    fontWeight: "bold",
    color: "#FE6847",
  },
  loginSubText: {
    fontSize: 16,
    color: "#000",
  },
  inputContainer: {
    width: "100%",
    marginBottom: 20,
    flexGrow: 1, // Allows expansion without compression
    justifyContent: "center",
  },
  input: {
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    width: "100%",
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
  },
  toggleText: {
    fontSize: 18,
    marginLeft: 10,
  },
  options: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 10,
  },
  forgotPassword: {
    color: "#007AFF",

  },
  credcontainer: {
    flexGrow: 1,
    justifyContent: "center",
    width: "100%",
  },
  loginButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 50,
    borderRadius: 8,
    marginTop: 20,
  },
  loginButtonText: {
    color: "#fff",
    fontSize: 18,
  },
  signupBox: {
    flexDirection: "row",
    marginTop: 15,
  },
  signupText: {
    color: "#007AFF",
    textDecorationLine: "underline",
  },
  errorText: {
    color: "red",
    marginTop: 10,
  },
  logincontainer: { flex: 1, justifyContent: "center", alignItems: "center", marginBottom: 60, },
  createonecontainer: { flex: 1, },
  loginbuttonview: { marginTop: 40, flex: 1, flexDirection: "row", justifyContent: "center" },
  loginbuttonviewtouch: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FE6847",
    paddingHorizontal: 40,
    borderRadius: 10,
    height: 40,
    shadowColor: "#000",
    shadowOffset: { width: 1, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,

  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  createoneview: { flexDirection: "row", gap: 7, justifyContent: "center", alignItems: "center", marginTop: 20, },
  linkText: { textDecorationLine: "underline", color: "#0496FF" },
});