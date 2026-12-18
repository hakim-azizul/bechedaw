function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

// Variables are added here by the task that first uses them.
export const env = {
  MONGODB_URI: required("MONGODB_URI"),
};
