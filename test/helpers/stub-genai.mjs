// Stands in for the Gemini client: gives back the replies in STUB_REPLIES, in order,
// and notes each call in STUB_CALLS. No network and no real key.
import { registerHooks } from 'node:module';

const source = `
import fs from 'node:fs';
const replies = JSON.parse(process.env.STUB_REPLIES);
export class GoogleGenAI {
  models = { generateContent: async () => { fs.appendFileSync(process.env.STUB_CALLS, 'x'); return { text: replies.shift() }; } };
}`;

registerHooks({
  resolve: (name, context, next) =>
    name === '@google/genai' ? { url: 'data:text/javascript,' + encodeURIComponent(source), shortCircuit: true } : next(name, context),
});
