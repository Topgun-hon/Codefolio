import Groq from "groq-sdk";
import { IProject, Project } from "@/models/project.model";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantResponse {
  message: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
}

export interface StreamCallbacks {
  onText: (chunk: string) => void;
  onDone: (fullText: string) => void;
  onError: (error: Error) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const MODEL = "llama-3.3-70b-versatile"; // Best free model on Groq
const MAX_TOKENS = 1024;

const SYSTEM_PROMPT = `You are a smart project management assistant.
Your role is to help users manage, understand, and improve their projects.

You can:
- Summarize and explain project details
- Suggest priorities and next actions
- Identify risks or blockers
- Generate project reports or status updates
- Answer any question using the project data provided

Always be concise, actionable, and professional.
When project data is provided, refer to it specifically in your responses.`;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatProjectContext(projects: IProject[]): string {
  if (!projects.length) return "";

  const formatted = projects
    .map((p) =>
      [
        `• Title: ${p.title}`,
        p.description ? `  Description: ${p.description}` : null,
        `  Owner (userId): ${p.userId}`,
        `  Created: ${p.createdAt.toDateString()}`,
        `  Updated: ${p.updatedAt.toDateString()}`,
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");

  return `\n\n--- User Projects ---\n${formatted}\n---------------------`;
}

// ─── Service ──────────────────────────────────────────────────────────────────

export class AssistantService {
  private client: Groq;
  private sessions: Map<string, ConversationMessage[]>;

  constructor(apiKey?: string) {
    this.client = new Groq({
      apiKey: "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"
    });
    this.sessions = new Map();
  }

  /**
   * Primary method called by the controller.
   * Fetches the user's projects from MongoDB, then runs a multi-turn chat.
   */
  async handleChat(
    userId: string,
    message: string,
  ): Promise<AssistantResponse> {
    const projects = await Project.find({ userId });
    return this.chat(userId, message, projects);
  }

  // ── Multi-turn: persistent conversation per session ───────────────────────

  async chat(
    sessionId: string,
    userMessage: string,
    projects: IProject[] = [],
  ): Promise<AssistantResponse> {
    const history = this.sessions.get(sessionId) ?? [];

    const context = formatProjectContext(projects);
    const content = context ? `${userMessage}\n${context}` : userMessage;

    history.push({ role: "user", content });

    const response = await this.client.chat.completions.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history],
    });

    const assistantText = response.choices[0]?.message?.content ?? "";

    history.push({ role: "assistant", content: assistantText });
    this.sessions.set(sessionId, history);

    return {
      message: assistantText,
      usage: {
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0,
      },
    };
  }

  // ── Single-turn: one-off question with project context ────────────────────

  async ask(
    userMessage: string,
    projects: IProject[] = [],
  ): Promise<AssistantResponse> {
    const context = formatProjectContext(projects);
    const content = context ? `${userMessage}\n${context}` : userMessage;

    const response = await this.client.chat.completions.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content },
      ],
    });

    const message = response.choices[0]?.message?.content ?? "";

    return {
      message,
      usage: {
        inputTokens: response.usage?.prompt_tokens ?? 0,
        outputTokens: response.usage?.completion_tokens ?? 0,
      },
    };
  }

  // ── Streaming: token-by-token response ───────────────────────────────────

  async stream(
    userMessage: string,
    projects: IProject[] = [],
    callbacks: StreamCallbacks,
  ): Promise<void> {
    const context = formatProjectContext(projects);
    const content = context ? `${userMessage}\n${context}` : userMessage;

    try {
      let fullText = "";

      const stream = await this.client.chat.completions.create({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        stream: true,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content },
        ],
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? "";
        if (text) {
          fullText += text;
          callbacks.onText(text);
        }
      }

      callbacks.onDone(fullText);
    } catch (err) {
      callbacks.onError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  // ── Utility helpers ───────────────────────────────────────────────────────

  async summarizeProject(project: IProject): Promise<string> {
    const { message } = await this.ask(
      "Give me a 2-sentence summary of this project and its current state.",
      [project],
    );
    return message;
  }

  async suggestNextActions(project: IProject): Promise<string> {
    const { message } = await this.ask(
      "Suggest 3 actionable next steps the team should take for this project.",
      [project],
    );
    return message;
  }

  async generateStatusReport(projects: IProject[]): Promise<string> {
    const { message } = await this.ask(
      "Generate a brief status report for all the projects listed below.",
      projects,
    );
    return message;
  }

  // ── Session management ────────────────────────────────────────────────────

  clearSession(sessionId: string): void {
    this.sessions.delete(sessionId);
  }

  getHistory(sessionId: string): ConversationMessage[] {
    return this.sessions.get(sessionId) ?? [];
  }
}

// ─── Singleton export ─────────────────────────────────────────────────────────

export const assistantService = new AssistantService();