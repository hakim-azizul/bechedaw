// Finds the text anywhere, in upper or lower case. Characters with a meaning in a regex, such as
// "." and "*", are escaped, so they only match themselves (NFR-SEC-13).
export function contains(text: string) {
  return { $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
}
