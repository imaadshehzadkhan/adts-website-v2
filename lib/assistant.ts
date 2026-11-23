/* Opens the shared ADTS Assistant panel from anywhere on the site. */

export type AssistantSource = "hero_prompt" | "ask_adts" | "services_explorer" | "assistant" | "contact";

export type AssistantRequest = {
  q?: string;
  source: AssistantSource;
  services?: string[];
  audience?: string;
};

export const ASSISTANT_EVENT = "adts:assistant";

export function openAssistant(detail: AssistantRequest) {
  window.dispatchEvent(new CustomEvent<AssistantRequest>(ASSISTANT_EVENT, { detail }));
}
