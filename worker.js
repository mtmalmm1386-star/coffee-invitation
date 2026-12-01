
const APPS_SCRIPT_URL = "YOUR_NEW_GOOGLE_APPS_SCRIPT_URL";

export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS, GET",
      "Access-Control-Allow-Headers": "Content-Type"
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
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json; charset=UTF-8"
          }
        }
      );
    }

    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ ok: false, error: "Method not allowed" }),
        {
          status: 405,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json; charset=UTF-8"
          }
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
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json; charset=UTF-8"
            }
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

      return new Response(JSON.stringify(result), {
        status: response.ok ? 200 : 502,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json; charset=UTF-8"
        }
      });

    } catch (error) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: "خطا در ثبت پاسخ"
        }),
        {
          status: 500,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json; charset=UTF-8"
          }
        }
      );
    }
  }
};
