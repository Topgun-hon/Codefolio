
import Anthropic from "@anthropic-ai/sdk";
import { IProject } from "../models/project.model";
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

const MODEL = "claude-sonnet-4-6";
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

/**
 * Formats an IProject document into a readable context block
 * that Claude can reason about clearly.
 */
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
  private client: Anthropic;
  private sessions: Map<string, ConversationMessage[]>;

  constructor(apiKey?: string) {
    this.client = new Anthropic({
      apiKey: apiKey ?? process.env.ANTHROPIC_API_KEY,
    });
    this.sessions = new Map();
  }

  // ── Single-turn: one-off question with project context ────────────────────

  async ask(
    userMessage: string,
    projects: IProject[] = [],
  ): Promise<AssistantResponse> {
    const context = formatProjectContext(projects);
    const content = context ? `${userMessage}\n${context}` : userMessage;

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content }],
    });

    const message =
      response.content[0].type === "text" ? response.content[0].text : "";

    return {
      message,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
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

    const response = await this.client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: SYSTEM_PROMPT,
      messages: history,
    });

    const assistantText =
      response.content[0].type === "text" ? response.content[0].text : "";

    history.push({ role: "assistant", content: assistantText });
    this.sessions.set(sessionId, history);

    return {
      message: assistantText,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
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

      const stream = this.client.messages.stream({
        model: MODEL,
        max_tokens: MAX_TOKENS,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content }],
      });

      stream.on("text", (chunk) => {
        fullText += chunk;
        callbacks.onText(chunk);
      });

      await stream.finalMessage();
      callbacks.onDone(fullText);
    } catch (err) {
      callbacks.onError(err instanceof Error ? err : new Error(String(err)));
    }
  }

  // ── Utility helpers ───────────────────────────────────────────────────────

  /** Generate a concise 2-sentence summary of a single project */
  async summarizeProject(project: IProject): Promise<string> {
    const { message } = await this.ask(
      "Give me a 2-sentence summary of this project and its current state.",
      [project],
    );
    return message;
  }

  /** Suggest 3 actionable next steps for a project */
  async suggestNextActions(project: IProject): Promise<string> {
    const { message } = await this.ask(
      "Suggest 3 actionable next steps the team should take for this project.",
      [project],
    );
    return message;
  }

  /** Generate a status report across multiple projects */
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