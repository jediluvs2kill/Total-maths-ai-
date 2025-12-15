export interface MathTopic {
  id: string;
  title: string;
  shortDescription: string;
}

export interface DayModule {
  day: number;
  title: string;
  theme: string; // e.g., "Foundations", "Change", "Uncertainty"
  topics: MathTopic[];
}

export interface TopicContent {
  title: string;
  analogy: string; // The "God/Math" connection explanation
  explanation: string; // The technical explanation (Markdown)
  chartType: 'line' | 'scatter' | 'bar' | 'none';
  chartData?: any[]; // Data for Recharts
  chartLabel?: string;
  keyEquation?: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
  category: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}