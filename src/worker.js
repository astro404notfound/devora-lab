import { onRequestPost as tutor } from "../functions/api/tutor.js";
import { onRequestPost as quiz } from "../functions/api/quiz.js";
import { onRequestPost as challenges } from "../functions/api/challenges.js";

const routes = { "/api/tutor": tutor, "/api/quiz": quiz, "/api/challenges": challenges };

export default {
  fetch(request, env) {
    const handler = routes[new URL(request.url).pathname];
    if (!handler) return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response("Not allowed", { status: 405 });
    return handler({ request, env });
  }
};
