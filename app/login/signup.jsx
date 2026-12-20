import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Alert, StyleSheet, StatusBar } from "react-native";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth, firestore } from "../../services/firebaseConfig.js";
import { setDoc, doc } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

const SignPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill all fields");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(firestore, `users/${user.uid}`), { formfilled: false });
      Alert.alert("Success", "Account created!");
      router.replace("/homescreen");
    } catch (err) {
      Alert.alert("Error", err.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>
      <StatusBar backgroundColor="white" barStyle="dark-content" />
      
      <TouchableOpacity style={styles.backButton} onPress={() => router.replace("/login")}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.welcomeBox}>
        <Text style={styles.welcomeText}>Create Account</Text>
        <Text style={styles.loginSubText}>Sign up to continue</Text>
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
          placeholderTextColor="#888"
        />

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!passwordVisible}
            style={styles.passwordInput}
            placeholderTextColor="#888"
          />
          <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
            <Ionicons name={passwordVisible ? "eye" : "eye-off"} size={24} color="#666" />
          </TouchableOpacity>
        </View>

        <View style={styles.passwordContainer}>
          <TextInput
            placeholder="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!confirmPasswordVisible}
            style={styles.passwordInput}
            placeholderTextColor="#888"
          />
          <TouchableOpacity onPress={() => setConfirmPasswordVisible(!confirmPasswordVisible)}>
            <Ionicons name={confirmPasswordVisible ? "eye" : "eye-off"} size={24} color="#666" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.logincontainer}>
        <TouchableOpacity style={styles.loginbuttonviewtouch} onPress={handleRegister} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
        </TouchableOpacity>

        <View style={styles.createoneview}>
          <Text style={styles.loginSubText}>Already have an account?</Text>
          <Text onPress={() => router.replace("/login/login")} style={styles.linkText}>Login</Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 15,
    marginTop: 35,
    marginBottom: 55,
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
    marginTop: 80,
    alignItems: "center",
    flexGrow: 0,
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
    flexGrow: 1,
    justifyContent: "center",
  },
  input: {
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 10,
    color: "#333",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    width: "100%",
    marginBottom: 10,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 12,
    color: "#333",
  },
  loginbuttonviewtouch: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FE6847",
    paddingHorizontal: 40,
    borderRadius: 10,
    height: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  createoneview: {
    flexDirection: "row",
    gap: 7,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  linkText: {
    textDecorationLine: "underline",
    color: "#0496FF",
  },
  logincontainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",

  },
});

export default SignPage;