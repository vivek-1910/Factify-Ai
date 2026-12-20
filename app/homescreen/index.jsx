import React, { useState, useEffect, useRef } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  TouchableWithoutFeedback, 
  ScrollView, 
  StatusBar, 
  SafeAreaView, 
  StyleSheet, 
  Modal, 
  Image, 
  Platform, 
  KeyboardAvoidingView,
  Animated,
  Easing,
  Dimensions,
  Keyboard
} from "react-native";
import { firestore, auth } from '../../services/firebaseConfig';
import { collection, addDoc, query, onSnapshot, doc, updateDoc, arrayUnion, orderBy, getDoc } from "firebase/firestore";
import { CohereClient } from "cohere-ai";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import useUserData from "./useUserData";
import { createDrawerNavigator } from '@react-navigation/drawer';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import LinearGradient from 'react-native-linear-gradient';
import { BlurView } from "@react-native-community/blur";

const { width, height } = Dimensions.get('window');

// Cohere AI Client
const cohere = new CohereClient({
  token: process.env.EXPO_PUBLIC_COHERE_API_KEY,
});

const Drawer = createDrawerNavigator();

const MainApp = () => {
  // State management
  const [userInput, setUserInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [chatSessions, setChatSessions] = useState([]);
  const [currentChatId, setCurrentChatId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState("message");
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  
  // Refs
  const endOfChatRef = useRef(null);
  const scrollViewRef = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(height)).current;
  
  // Custom hooks
  const userData = useUserData();

  // Animation effects
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
    
    Animated.spring(slideAnim, {
      toValue: 0,
      friction: 8,
      useNativeDriver: true,
    }).start();
  }, []);

  // Initialize chat on first render
  useEffect(() => {
    handleNewChat();
  }, []);

  // Fetch chat sessions
  useEffect(() => {
    const fetchChatSessions = async () => {
      const user = auth.currentUser;
      if (user) {
        const chatsRef = collection(firestore, `users/${user.uid}/chats`);
        const q = query(chatsRef, orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const sessions = snapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name || "New Chat",
            ...doc.data()
          }));
          setChatSessions(sessions);
        });
        return () => unsubscribe();
      }
    };
    fetchChatSessions();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (!isUserScrolling) {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  // Helper functions
  const getFormattedDate = () => new Date().toLocaleDateString('en-GB');
  const CURRENT_DATE = getFormattedDate();

  // Input type detection
  const detectUserInputType = (input) => {
    const youtubeRegex = /(?:youtube\.com\/(?:.*[\/?&]v=|shorts\/)|youtu\.be\/)/;
    const websiteRegex = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-]*)*\/?$/;
    
    if (youtubeRegex.test(input)) return "shortsLink";
    if (websiteRegex.test(input)) return "website";
    return "message";
  };

  const handleInputChange = (text) => {
    setUserInput(text);
    setSelectedOption(detectUserInputType(text));
  };

  // Chat initialization
  const initializeChatWithWelcomeMessage = async () => {
    const user = auth.currentUser;
    if (!user) return;

    const welcomeMessage = {
      role: 'CHATBOT',
      content: "Hello! I'm your Factify-AI. How can I help you today?",
      timestamp: new Date(),
    };

    try {
      const chatsRef = collection(firestore, `users/${user.uid}/chats`);
      const chatDoc = await addDoc(chatsRef, {
        name: "New Chat",
        messages: [welcomeMessage],
        createdAt: new Date(),
      });

      setCurrentChatId(chatDoc.id);
      setMessages([welcomeMessage]);
    } catch (error) {
      console.error("Error initializing chat:", error.message);
    }
  };

  // AI Response generation
  const fetchAIResponse = async (message) => {
    try {
      const formattedHistory = messages.map((msg) => {
        return `${msg.role === 'USER' ? 'User' : 'AI'}: ${msg.content}`;
      }).join("\n");

      const newPrompt = `Todays Date is ${CURRENT_DATE} give answer by checking info till this date,date format is in dd/mm/yyyy,
        You are Factify-AI, an intelligent fact-checking assistant. Your purpose is to verify the accuracy of claims and statements. Your analysis should be objective and provide well-supported conclusions.
        ${formattedHistory}\n    
        User: ${message}

        Based on the provided information, is the statement true or false or partially-true? If true, say "True Fact." If false, say "False Fact", and if partially true, say "Partially True Fact" and explain why with supporting evidence.
      `.trim();

      const response = await cohere.generate({
        model: "command-r-plus",
        prompt: newPrompt,
        temperature: 0.3,
        promptTruncation: "AUTO",
        connectors: [{
          "id": "web-search",
          "options": {
            "query": message,
            "site": "https://www.poynter.org"
          }
        }, {
          "id": "web-search",
          "options": {
            "query": message,
            "site": "https://www.google.com"
          }
        }],
        preamble: `Todays Date is ${CURRENT_DATE} give answer by checking info till this date ,date format is in dd/mm/yyyy,
          You are Factify-AI, an intelligent fact-checking assistant. Your purpose is to verify the accuracy of claims and statements. Your analysis should be objective and transparent.
          If the statement is true, only say "True Fact." If it is false, only say "False Fact."
        `
      });

      if (response?.generations?.length > 0) {
        return response.generations[0].text.trim();
      }
      return "Sorry, I couldn't generate a response.";
    } catch (error) {
      console.error("Error generating AI response:", error.message);
      return "Sorry, I couldn't generate a response.";
    }
  };

  // Message handling
  const handleSendMessage = async () => {
    if (!userInput.trim() || !userData) return;
    const user = auth.currentUser;
    if (!user) return;

    setIsLoading(true);

    // Handle different input types
    if (selectedOption === "shortsLink") {
      setUserInput("");
      await handleShortsLink(userInput);
      setIsLoading(false);
      return;
    }

    if (selectedOption === "website") {
      try {
        const response = await fetch(userInput);
        const data = await response.text();
        console.log("Website content:", data);
      } catch (error) {
        console.error("Error fetching the website:", error);
      }
    }

    const newMessage = {
      role: 'USER',
      content: userInput,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, newMessage]);
    setUserInput("");

    try {
      let chatId = currentChatId;
      let isNewChat = !chatId;

      if (!chatId) {
        const chatsRef = collection(firestore, `users/${user.uid}/chats`);
        const chatDoc = await addDoc(chatsRef, {
          name: "New Chat",
          messages: [newMessage],
          createdAt: new Date(),
        });
        chatId = chatDoc.id;
        setCurrentChatId(chatId);
      }

      const chatRef = doc(firestore, `users/${user.uid}/chats`, chatId);
      const chatSnap = await getDoc(chatRef);
      
      if (chatSnap.exists() && chatSnap.data().name === "New Chat") {
        await updateDoc(chatRef, { name: userInput });
      }

      await updateDoc(chatRef, { messages: arrayUnion(newMessage) });

      const aiResponse = await fetchAIResponse(userInput);
      const aiMessage = {
        role: 'CHATBOT',
        content: aiResponse || "I'm not sure how to respond.",
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
      await updateDoc(chatRef, { messages: arrayUnion(aiMessage) });
    } catch (error) {
      console.error("Error handling chat:", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // YouTube video handling
  const fetchYouTubeVideoDetails = async (videoId) => {
    const apiKey = process.env.EXPO_PUBLIC_YOUTUBE_API_KEY;
    const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${apiKey}`;

    try {
      const response = await fetch(apiUrl);
      const data = await response.json();

      if (data.items?.length > 0) {
        const video = data.items[0];
        const captionUrl = await fetchYouTubeCaptions(videoId);
        return {
          title: video.snippet.title,
          description: video.snippet.description,
          caption: captionUrl,
          thumbnail: video.snippet.thumbnails.medium.url
        };
      }
      return null;
    } catch (error) {
      console.error("Error fetching video details:", error);
      return null;
    }
  };

  const fetchYouTubeCaptions = async (videoId) => {
    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/captions?videoId=${videoId}&key=${process.env.EXPO_PUBLIC_YOUTUBE_API_KEY}`
      );
      const captionsData = await response.json();
      return captionsData.items?.[0]?.id || null;
    } catch (error) {
      console.error("Error fetching captions:", error);
      return null;
    }
  };

  const extractVideoIdFromLink = (shortsLink) => {
    const regex = /(?:youtube\.com\/(?:.*[\/?&]v=|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})(?:[?&]|$)/;
    const match = shortsLink.match(regex);
    return match ? match[1] : null;
  };

  const handleShortsLink = async (shortsLink) => {
    if (!shortsLink.trim() || !auth.currentUser) return;
    const user = auth.currentUser;
    const videoId = extractVideoIdFromLink(shortsLink);
    const videoDetails = await fetchYouTubeVideoDetails(videoId);

    if (videoDetails) {
      const { title, description, thumbnail } = videoDetails;
      const userMessage = {
        role: 'USER',
        content: shortsLink,
        videoTitle: title,
        videoDescription: description,
        thumbnail: thumbnail,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, userMessage]);

      try {
        let chatId = currentChatId;
        if (!chatId) {
          const chatsRef = collection(firestore, `users/${user.uid}/chats`);
          const chatDoc = await addDoc(chatsRef, {
            name: "New Chat",
            messages: [userMessage],
            createdAt: new Date(),
          });
          chatId = chatDoc.id;
          setCurrentChatId(chatId);
        } else {
          const chatRef = doc(firestore, `users/${user.uid}/chats`, chatId);
          await updateDoc(chatRef, { messages: arrayUnion(userMessage) });
        }

        const videoContent = videoDetails.captionUrl
          ? await fetchVideoTranscript(videoDetails.captionUrl)
          : description;

        const prompt = `
        You are Factify-AI, an intelligent fact-checking assistant. Your purpose is to verify the accuracy of claims and statements. 
        Below is the content from a YouTube Short. Please determine whether the claim in this video is true, false, or partially true, and explain why.

        Video Title: ${title}
        Description: ${description}
        Transcription (if available): ${videoContent}

        Based on the provided information, is the statement true or false or partially true? If true, say "True Fact". If false, say "False Fact", If partially true, say "Partially True Fact" and explain why with supporting evidence.
      `;

        const aiResponse = await fetchAIResponse(prompt);
        const aiMessage = {
          role: 'CHATBOT',
          content: aiResponse || "I'm not sure how to respond.",
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, aiMessage]);
        await updateDoc(doc(firestore, `users/${user.uid}/chats`, chatId), {
          messages: arrayUnion(aiMessage),
        });
      } catch (error) {
        console.error("Error handling Shorts link:", error.message);
      }
    } else {
      console.log("Failed to fetch video details.");
    }
  };

  // Chat management
  const handleNewChat = async () => {
    setMessages([]);
    setCurrentChatId(null);
    await initializeChatWithWelcomeMessage();
    handleMenuOptionSelect("message");
  };

  const selectChat = async (chatId) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const chatRef = doc(firestore, `users/${user.uid}/chats`, chatId);
        const chatSnap = await getDoc(chatRef);

        if (chatSnap.exists()) {
          const chatData = chatSnap.data();
          setMessages(chatData.messages || []);
          setCurrentChatId(chatId);
        }
      }
    } catch (error) {
      console.error("Error loading chat history:", error);
    }
  };

  const handleLogout = () => {
    auth.signOut()
      .then(() => console.log("User logged out"))
      .catch((error) => console.error("Logout error:", error));
  };

  // Menu handling
  const handleMenuOptionSelect = (option) => {
    setSelectedOption(option);
    setIsMenuOpen(false);
    if (option === "message") console.log("User wants to ask through message:", userInput);
    else if (option === "shortsLink") console.log("User wants to ask through Shorts link");
    else if (option === "website") console.log("User wants to ask through a Website URL:", userInput);
  };

  // Drawer content component
  const DrawerContent = () => (
    <LinearGradient 
      colors={['#1a1a2e', '#16213e']} 
      style={styles.drawerContainer}
    >
      <View style={styles.drawerHeader}>
        <Text style={styles.drawerTitle}>Factify-AI</Text>
        <Text style={styles.drawerSubtitle}>Your Fact-Checking Assistant</Text>
      </View>

      <TouchableOpacity 
        style={styles.newChatButton} 
        onPress={handleNewChat}
        activeOpacity={0.7}
      >
        <Icon name="plus-circle" size={20} color="#fff" />
        <Text style={styles.newChatText}>New Chat</Text>
      </TouchableOpacity>

      <ScrollView style={styles.chatList}>
        {chatSessions.map((chat) => (
          <TouchableOpacity 
            key={chat.id} 
            onPress={() => selectChat(chat.id)} 
            style={[
              styles.chatItem,
              currentChatId === chat.id && styles.activeChatItem
            ]}
            activeOpacity={0.7}
          >
            <Icon 
              name="message-text" 
              size={18} 
              color={currentChatId === chat.id ? "#FE6847" : "#888"} 
            />
            <Text 
              style={[
                styles.chatItemText,
                currentChatId === chat.id && styles.activeChatItemText
              ]}
              numberOfLines={1}
            >
              {chat.name || "New Chat"}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={handleLogout}
        activeOpacity={0.7}
      >
        <Icon name="logout" size={18} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </LinearGradient>
  );

  // Message component
  const MessageBubble = ({ msg, index }) => {
    const isUser = msg.role === 'USER';
    const isLast = index === messages.length - 1;
    
    return (
      <Animated.View
        style={[
          styles.message,
          isUser ? styles.userMessage : styles.aiMessage,
          isLast && styles.lastMessage,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }]
          }
        ]}
      >
        <View style={styles.messageContent}>
          <View style={styles.messageHeader}>
            {!isUser && (
              <View style={styles.aiAvatar}>
                <Icon name="robot" size={20} color="#fff" />
              </View>
            )}
            <Text style={[
              styles.senderName,
              isUser ? styles.userSenderName : styles.aiSenderName
            ]}>
              {isUser ? "You" : "Factify-AI"}
            </Text>
            {isUser && (
              <View style={styles.userAvatar}>
                <Icon name="account" size={20} color="#fff" />
              </View>
            )}
          </View>
          
          <Text style={styles.messageText}>{msg.content}</Text>

          {msg.thumbnail && (
            <View style={styles.videoPreview}>
              <Image 
                source={{ uri: msg.thumbnail }} 
                style={styles.thumbnail} 
                resizeMode="cover"
              />
              <Text style={styles.videoTitle} numberOfLines={2}>{msg.videoTitle}</Text>
            </View>
          )}
        </View>
      </Animated.View>
    );
  };

  return (
    <Drawer.Navigator 
      drawerContent={DrawerContent}
      screenOptions={{
        drawerStyle: { width: width * 0.8 },
        drawerType: 'slide',
        overlayColor: 'transparent',
      }}
    >
      <Drawer.Screen name="Factify-AI">
        {() => (
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={{ flex: 1 }}
            keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
              <LinearGradient 
                colors={['#0f0c29', '#302b63', '#24243e']} 
                style={{ flex: 1 }}
              >
                <StatusBar barStyle="light-content" />

                <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
                  <ScrollView
                    ref={scrollViewRef}
                    contentContainerStyle={styles.messagesContainer}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    onContentSizeChange={() => {
                      if (!isUserScrolling) {
                        scrollViewRef.current?.scrollToEnd({ animated: true });
                      }
                    }}
                    onScrollBeginDrag={() => setIsUserScrolling(true)}
                    onMomentumScrollEnd={() => setIsUserScrolling(false)}
                  >
                    {messages.map((msg, index) => (
                      <MessageBubble key={index} msg={msg} index={index} />
                    ))}
                    <View ref={endOfChatRef} style={{ height: 20 }} />
                  </ScrollView>

                  {/* Input Area */}
                  <View style={styles.inputContainer}>
                    <TouchableOpacity
                      onPress={() => setIsMenuOpen(!isMenuOpen)}
                      style={styles.plusButton}
                      activeOpacity={0.7}
                    >
                      <Icon 
                        name={isMenuOpen ? "close" : "plus"} 
                        size={24} 
                        color="#fff" 
                      />
                    </TouchableOpacity>

                    <TextInput
                      value={userInput}
                      onChangeText={handleInputChange}
                      placeholder="Ask Factify to verify something..."
                      placeholderTextColor="#aaa"
                      style={styles.input}
                      multiline
                      blurOnSubmit={false}
                      onSubmitEditing={handleSendMessage}
                    />

                    <TouchableOpacity 
                      onPress={handleSendMessage} 
                      style={styles.sendButton}
                      activeOpacity={0.7}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <Icon name="send" size={20} color="#fff" />
                      )}
                    </TouchableOpacity>
                  </View>
                </Animated.View>

                {/* Popup Menu */}
                <Modal 
                  transparent 
                  visible={isMenuOpen} 
                  animationType="fade"
                  onRequestClose={() => setIsMenuOpen(false)}
                >
                  <BlurView
                    style={styles.absolute}
                    blurType="dark"
                    blurAmount={10}
                    reducedTransparencyFallbackColor="black"
                  />
                  <TouchableOpacity 
                    style={styles.menuOverlay} 
                    onPress={() => setIsMenuOpen(false)}
                    activeOpacity={1}
                  >
                    <Animated.View 
                      style={[
                        styles.popupMenu,
                        { 
                          opacity: fadeAnim,
                          transform: [{ scale: fadeAnim }] 
                        }
                      ]}
                    >
                      <Text style={styles.popupMenuTitle}>Select Input Type</Text>
                      
                      <TouchableOpacity 
                        style={styles.popupMenuItem} 
                        onPress={() => handleMenuOptionSelect("message")}
                        activeOpacity={0.7}
                      >
                        <Icon name="message-text" size={24} color="#FE6847" />
                        <Text style={styles.popupMenuText}>Text Message</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.popupMenuItem} 
                        onPress={() => handleMenuOptionSelect("shortsLink")}
                        activeOpacity={0.7}
                      >
                        <Icon name="youtube" size={24} color="#FE6847" />
                        <Text style={styles.popupMenuText}>YouTube Short</Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        style={styles.popupMenuItem} 
                        onPress={() => handleMenuOptionSelect("website")}
                        activeOpacity={0.7}
                      >
                        <Icon name="web" size={24} color="#FE6847" />
                        <Text style={styles.popupMenuText}>Website URL</Text>
                      </TouchableOpacity>
                    </Animated.View>
                  </TouchableOpacity>
                </Modal>
              </LinearGradient>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        )}
      </Drawer.Screen>
    </Drawer.Navigator>
  );
}

// Modern, futuristic styles
const styles = StyleSheet.create({
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  
  /** 🔹 DRAWER STYLES **/
  drawerContainer: {
    flex: 1,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 50,
    paddingHorizontal: 20,
  },
  drawerHeader: {
    paddingVertical: 25,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
    marginBottom: 20,
  },
  drawerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 5,
  },
  drawerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  
  /** 🔹 CHAT LIST STYLES **/
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FE6847',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#FE6847',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  newChatText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  chatList: {
    flex: 1,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  activeChatItem: {
    backgroundColor: 'rgba(254, 104, 71, 0.15)',
    borderLeftWidth: 3,
    borderLeftColor: '#FE6847',
  },
  chatItemText: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
    marginLeft: 12,
    flex: 1,
  },
  activeChatItemText: {
    color: '#fff',
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    marginVertical: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 10,
  },
  
  /** 🔹 MESSAGE STYLES **/
  messagesContainer: {
    padding: 15,
    paddingBottom: 90,
  },
  message: {
    maxWidth: '85%',
    padding: 15,
    borderRadius: 18,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#FE6847',
    borderTopRightRadius: 4,
    borderBottomLeftRadius: 18,
  },
  aiMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderTopLeftRadius: 4,
    borderBottomRightRadius: 18,
  },
  lastMessage: {
    marginBottom: 20,
  },
  messageContent: {
    flexDirection: 'column',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  aiAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FE6847',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#4a6cf7',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  senderName: {
    fontSize: 14,
    fontWeight: '700',
  },
  userSenderName: {
    color: '#fff',
  },
  aiSenderName: {
    color: '#FE6847',
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    color: '#fff',
  },
  
  /** 🔹 VIDEO PREVIEW STYLES **/
  videoPreview: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  thumbnail: {
    width: '100%',
    height: 180,
  },
  videoTitle: {
    padding: 12,
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  
  /** 🔹 INPUT AREA STYLES **/
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingBottom: Platform.OS === 'ios' ? 25 : 15,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    minHeight: 50,
    maxHeight: 120,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 25,
    fontSize: 16,
    color: '#fff',
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 10,
  },
  plusButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FE6847',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#FE6847',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  sendButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#4a6cf7',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4a6cf7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  
  /** 🔹 POPUP MENU STYLES **/
  menuOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  popupMenu: {
    width: width * 0.8,
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    padding: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  popupMenuTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 20,
    textAlign: 'center',
  },
  popupMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  popupMenuText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 15,
  },
});

export default MainApp;