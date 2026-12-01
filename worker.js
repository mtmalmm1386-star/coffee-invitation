
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbykCmqgPfFF0F2vEmZt5HLQm29AltBgs67tvq4FKtbPq_lEmTBKnPUZf4xyy_kbEC8xtg/exec";

export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const headers = {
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
      return new Response(JSON.stringify({
        ok: true,
        message: "Coffee Invitation API is running ❤️"
      }), {
        status: 200,
        headers
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({
        ok: false,
        error: "Method not allowed"
      }), {
        status: 405,
        headers
      });
    }

    try {
      const data = await request.json();
      const decision = String(data.decision || "");

      if (!["accepted", "declined"].includes(decision)) {
        return new Response(JSON.stringify({
          ok: false,
          error: "Invalid decision"
        }), {
          status: 400,
          headers
        });
      }

      const response = await fetch(APPS_SCRIPT_URL, {
        method: "POST",
        redirect: "follow",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ decision })
      });

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        return new Response(JSON.stringify({
          ok: false,
          error: "Google Script returned an invalid response",
          details: responseText.slice(0, 500)
        }), {
          status: 502,
          headers
        });
      }

      if (!response.ok || !result.ok) {
        return new Response(JSON.stringify({
          ok: false,
          error: result.error || "Google Sheets registration failed"
        }), {
          status: 502,
          headers
        });
      }

      return new Response(JSON.stringify({
        ok: true,
        message: "پاسخ با موفقیت در شیت ثبت شد ❤️"
      }), {
        status: 200,
        headers
      });

    } catch (error) {
      return new Response(JSON.stringify({
        ok: false,
        error: error.message || "خطای نامشخص"
      }), {
        status: 500,
        headers
      });
    }
  }
};
