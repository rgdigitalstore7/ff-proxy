export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);
    const uid = (url.searchParams.get("uid") || "").trim();

    if (!uid || !/^\d+$/.test(uid)) {
      return new Response(
        JSON.stringify({ success: false, error: "मान्य अंकको UID चाहिन्छ।" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        }
      );
    }

    const targets = [
      "https://shop.garena.sg/api/auth/player_id_login",
      "https://kiosgamer.co.id/api/auth/player_id_login"
    ];

    for (const target of targets) {
      try {
        const res = await fetch(target, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json, text/plain, */*",
            "Origin": "https://shop.garena.sg",
            "Referer": "https://shop.garena.sg/",
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
          },
          body: JSON.stringify({
            app_id: 100067,
            login_id: uid,
            app_server_id: 0
          })
        });

        const text = await res.text();
        let raw = {};
        try {
          raw = JSON.parse(text);
        } catch {
          raw = {};
        }

        const data = raw.data || raw;
        const nickname =
          data.nickname || data.role_name || data.player_name || data.name || null;
        const region = data.region || data.server || data.country || null;
        const openId = data.open_id || data.openid || data.uid || null;

        if (nickname || openId) {
          return new Response(
            JSON.stringify({
              success: true,
              uid,
              nickname: nickname || "Unknown",
              region: region || "N/A",
              open_id: openId
            }),
            {
              status: 200,
              headers: { ...corsHeaders, "Content-Type": "application/json" }
            }
          );
        }
      } catch {}
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: "Worker मार्फत पनि डेटा आएन।"
      }),
      {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
};
