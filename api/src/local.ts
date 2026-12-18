// Local development only. On Vercel the platform serves src/app.ts directly.
import app from "./app.js";

const port = Number(process.env.PORT) || 5000;

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});
