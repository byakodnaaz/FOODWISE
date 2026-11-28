declare module '*localAi.mjs' {
  export function detectNavigationIntent(text: string): string | null;
  export function buildLocalRecipes(params: {
    ingredients?: unknown[];
    expiringItems?: unknown[];
    language?: string;
    query?: string;
  }): {
    id: string;
    title: string;
    prepTime: string;
    estimatedCost: string;
    priorityIngredients: string[];
    ingredients: { name: string; amount: string }[];
    steps: string[];
    wasteTip?: string;
  }[];
  export function localChatResponder(params: {
    message: string;
    language?: string;
    history?: unknown[];
    context?: Record<string, unknown>;
  }): {
    reply: string;
    action?: {
      type: string;
      route?: string;
      draft?: Record<string, unknown>;
    } | null;
    recipes?: unknown[];
  };
}
