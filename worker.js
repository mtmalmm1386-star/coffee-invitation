
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzESjWUbo5qa7WRLbwNKcwlqjDJOM06sYxLw1SDGQhrko1LpakAQX8ztKChyjWQ2Bzc-Q/exec";

export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const jsonHeaders = {
      ...corsHeaders,
      "Content-Type": "application/json; charset=UTF-8"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method === "GET") {
      return new Response(
        JSON.stringify({
          ok: true,
          message: "Coffee Date Worker is running ❤️"
        }),
        {
          status: 200,
          headers: jsonHeaders
        }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "Method not allowed"
        }),
        {
          status: 405,
          headers: jsonHeaders
        }
      );
    }

    try {
      const data = await request.json();
      const decision = String(data.decision || "");

      if (!["accepted", "declined"].includes(decision)) {
        return new Response(
          JSON.stringify({
            ok: false,
            error: "Invalid decision"
          }),
          {
            status: 400,
            headers: jsonHeaders
          }
        );
      }

      const response = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ decision })
      });

      const result = await response.json();

      return new Response(
        JSON.stringify(result),
        {
          status: response.ok && result.ok ? 200 : 502,
          headers: jsonHeaders
        }
      );

    } catch (error) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "خطا در ثبت پاسخ: " + error.message
        }),
        {
          status: 500,
          headers: jsonHeaders
        }
      );
    }
  }
};
