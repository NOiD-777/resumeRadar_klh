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

// Resume upload API
export const resumeAPI = {
  upload: async (file: File): Promise<any> => {
    const formData = new FormData();
    formData.append('resume', file);
    
    const response = await axios.post(
      'http://localhost:5678/webhook/57eec99d-6756-42d5-851f-b7a00c4637eb',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },
};

// Job upload API
export const jobAPI = {
  upload: async (jobData: {
    jobRole: string;
    domain: string;
    minExperienceYears: number;
    minMarks: number;
    skills: string[];
    topN: number;
  }): Promise<any> => {
    const response = await axios.post(
      'http://localhost:5678/webhook/f9862e72-d272-4572-99dc-ef5a75b5e41e',
      jobData,
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  },
};

// Matching API
export const matchingAPI = {
  getAvailablePositions: async (): Promise<any> => {
    const response = await axios.get(
      'http://localhost:5678/webhook/0da04d2b-7ab3-4634-b925-2ac4b5dbbca8'
    );
    return response.data;
  },
  
  startMatching: async (jobRole: string): Promise<any> => {
    const response = await axios.post(
      'http://localhost:5678/webhook/64560678-f1e1-45e5-b1a4-7e7d067565a6',
      { "body.jobRole": jobRole },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  },

  sendCandidateEmails: async (emails: string[]): Promise<any> => {
    const response = await axios.post(
      'http://localhost:5678/webhook/b5658a8c-2008-4e9c-a2d0-f3956cd7a23b',
      { emails },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.data;
  },
};

export default api;
