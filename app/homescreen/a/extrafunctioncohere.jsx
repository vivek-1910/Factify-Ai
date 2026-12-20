export const fetchAIResponse = async (message) => {
    try {
        const formattedHistory = messages.map((msg) => {
            return `${msg.role === 'USER' ? 'User' : 'AI'}: ${msg.content}`;
        }).join("\n");

        const newPrompt = `
        You are Factify-AI, an intelligent fact-checking assistant. Your purpose is to verify the accuracy of claims and statements. Your analysis should be objective and provide well-supported conclusions.
        ${formattedHistory}\n    
        User: ${message}

        Based on the provided information, is the statement true or false or partially-true? If true, say "True Fact." If false, say "False Fact", and if partially true, say "Partially True Fact" and explain why with supporting evidence.
      `.trim();

        const response = await cohere.generate({
            model: "command-r-plus",
            prompt: newPrompt,
            temperature: 0.3,
            // max_tokens: 150, set high and work on it later 
            promptTruncation: "AUTO",
            connectors: [{
                "id": "web-search",
                "options": {
                    "query": message,
                    "site": "https://www.google.com"
                }
            }],
            preamble: `
          You are Factify-AI, an intelligent fact-checking assistant. Your purpose is to verify the accuracy of claims and statements. Your analysis should be objective and transparent.
          If the statement is true, only say "True Fact." If it is false, only say "False Fact."
        `
        });
        console.log("AI Response:", response);
        if (response && response.generations && response.generations.length > 0) {
            return response.generations[0].text.trim();
        } else {
            return "Sorry, I couldn't generate a response.";
        }
    } catch (error) {
        console.error("Error generating AI response:", error.message);
        return "Sorry, I couldn't generate a response.";
    }
};





export const initializeChatWithWelcomeMessage = async () => {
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
