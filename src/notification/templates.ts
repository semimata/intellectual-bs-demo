// Notification templates. {{name}} placeholders are replaced with params.
// 通知のテンプレート。
export const TEMPLATES: Record<string, string> = {
  "order-shipped": "Your order {{orderId}} has been shipped.",
  "password-reset": "Use this link to reset your password: {{url}}",
};

export function render(template: string, params: Record<string, string>): string {
  const text = TEMPLATES[template];
  if (!text) throw new Error(`Unknown template: ${template}`);
  return text.replace(/\{\{(\w+)\}\}/g, (_, key: string) => params[key] ?? "");
}
