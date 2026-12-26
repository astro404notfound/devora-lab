import { onRequestPost } from "../functions/api/tutor.js";

export default {
  fetch(request, env) {
    if (new URL(request.url).pathname === "/api/tutor") {
      if (request.method !== "POST") return new Response("Not allowed", { status: 405 });
      return onRequestPost({ request, env });
    }
    return env.ASSETS.fetch(request);
  }
};
