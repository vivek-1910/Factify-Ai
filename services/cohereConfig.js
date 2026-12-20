
const API_KEY = process.env.EXPO_PUBLIC_COHERE_API_KEY;

export const getCohereResponse = async (userMessage) => {
  const url = 'https://api.cohere.ai/generate'; // Cohere API endpoint
  const headers = {
    'Authorization': `Bearer ${API_KEY}`,
    'Content-Type': 'application/json',
  };
  const body = JSON.stringify({
    model: 'command-xlarge-2021-11-08', // You can change the model if needed
    prompt: userMessage,
    max_tokens: 100,
  });

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body,
    });

    const data = await response.json();
    if (data && data.text) {
      return data.text; // Return the generated response
    } else {
      throw new Error('No response from Cohere');
    }
  } catch (error) {
    console.error('Error calling Cohere API:', error);
    return 'Sorry, I couldn\'t get a response right now.';
  }
};
