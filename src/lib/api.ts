import axios from "axios";

// Configure this to point to your FastAPI backend
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Prompt types
export interface Prompt {
  _id?: string;
  text: string;
  description: string;
  category: "email" | "matching" | "general";
  createdAt?: string;
  updatedAt?: string;
}

export interface PromptExecutionResult {
  result: string;
  prompt: Prompt;
}

// Prompt API calls
export const promptsAPI = {
  create: async (prompt: Omit<Prompt, "_id" | "createdAt" | "updatedAt">): Promise<Prompt> => {
    const response = await api.post("/prompts/create", prompt);
    return response.data;
  },

  list: async (): Promise<Prompt[]> => {
    const response = await api.get("/prompts/list");
    return response.data;
  },

  update: async (id: string, prompt: Partial<Prompt>): Promise<Prompt> => {
    const response = await api.put(`/prompts/update/${id}`, prompt);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/prompts/delete/${id}`);
  },

  execute: async (id: string, context?: Record<string, any>): Promise<PromptExecutionResult> => {
    const response = await api.post(`/prompts/execute/${id}`, { context });
    return response.data;
  },
};

export default api;
