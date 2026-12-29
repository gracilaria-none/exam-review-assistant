export const filePolicy = {
  allowed: ".pdf,.ppt,.pptx,.docx,.md,.markdown,.txt",
  maxSize: 20 * 1024 * 1024,
};
export const extension = (name: string) =>
  name.split(".").pop()?.toLowerCase() || "";
