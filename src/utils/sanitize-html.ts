import sanitizeHtml from "sanitize-html";

const inlineHtmlOptions: sanitizeHtml.IOptions = {
  allowedTags: ["strong", "em", "code"],
  allowedAttributes: {},
  disallowedTagsMode: "discard",
};

export function sanitizeInlineHtml(value: string): string {
  return sanitizeHtml(value, inlineHtmlOptions);
}
