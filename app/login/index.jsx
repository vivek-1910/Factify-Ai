import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Animated, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useFonts } from 'expo-font';
import { LinearGradient } from 'expo-linear-gradient'; 

const AnimatedText = ({ text, duration, delay, onComplete }) => {
  const [letters, setLetters] = useState([]);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const newLetters = text.split('').map(() => new Animated.Value(0));
    setLetters(newLetters);

    newLetters.forEach((anim, index) => {
      setTimeout(() => {
        Animated.timing(anim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      }, index * 150);
    });

    const hideText = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 1000,
        useNativeDriver: true,
      }).start();

      setTimeout(() => onComplete(), 1000);
    }, text.length * 150 + delay);

    return () => clearTimeout(hideText);
  }, [text, fadeAnim, delay, onComplete]);

  return (
    <View style={styles.textContainer}>
      {letters.map((anim, index) => (
        <Animated.Text key={index} style={[styles.animatedLetter, { opacity: anim }]}>
          {text[index]}
        </Animated.Text>
      ))}
    </View>
  );
};

const LoginHome = () => {
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    'SUSE-Regular': require('../../assets/fonts/SUSE-Regular.ttf'),
  });
  const [textIndex, setTextIndex] = useState(0);

  const messages = ["FACTIFY-AI", "Let's discover truth!", "Let's go..."];

  const nextText = () => {
    setTextIndex((prev) => (prev + 1) % messages.length);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logo}>
        <Image
          source={require('../../assets/images/loginhomelogo.png')}
          style={{ width: 200, height: 200 }}
        />
      </View>

      <View style={styles.messagesinfo}>
        <AnimatedText
          text={messages[textIndex]}
          duration={1000}
          delay={1000}
          onComplete={nextText}
          
        />
      </View>

      <View style={styles.logincontainer}>
        <View style={styles.loginbuttonview}>
          <TouchableOpacity
            style={styles.loginbuttonviewtouch}
            onPress={() => router.push('/login/login')}
          >
            <Text style={styles.buttonText}>Login</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.createonecontainer}>
          <View style={styles.createoneview}>
            <Text>Don't have an account?</Text>
            <TouchableOpacity onPress={() => router.push('/login/signup')}>
              <Text style={styles.linkText}>Create One</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default LoginHome;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messagesinfo: {
    flex: 1,
    justifyContent: 'center', // Centers vertically
    alignItems: 'center', // Centers horizontally
  },
  textContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  animatedLetter: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  logincontainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 190,
  },
  createonecontainer: {
    flex: 1,
    marginBottom: 0,
  },
  loginbuttonview: {
    marginTop: 80,
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginbuttonviewtouch: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FE6847',
    paddingHorizontal: 40,
    borderRadius: 10,
    marginBottom: 10,
    height: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  buttonText: {
    color: '#fff',
    fontFamily: 'SUSE-Regular',
    fontSize: 17,
    fontWeight: 'bold',
  },
  createoneview: {
    flexDirection: 'row',
    gap: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkText: {
    textDecorationLine: 'underline',
    color: '#0496FF',
  },
});