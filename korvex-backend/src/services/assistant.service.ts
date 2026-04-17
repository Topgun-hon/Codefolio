import { Chat } from "@/models/chat.model";

const HF_API_URL =
  "https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2";

const HF_API_KEY = process.env.HF_API_KEY;

export const generateResponse = async (message: string) => {
  const response = await fetch(HF_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HF_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      inputs: message,
      parameters: {
        max_new_tokens: 200,
        temperature: 0.7,
      },
    }),
    
  });

  type HFResponse = {
    generated_text: string;
  }[];

  const data = (await response.json()) as HFResponse;
  const result = data?.[0]?.generated_text;
  return result || "No response from AI";

};

// export const saveChat = async (
//   userId: string,
//   message: string,
//   response: string,
// ) => {
//   return await Chat.create({
//     userId,
//     message,
//     response,
//   });
//};

export const handleChat = async (_userId: string, message: string) => {
  const aiResponse = await generateResponse(message);
  return aiResponse;

  // return await saveChat(userId, message, aiResponse);
};
