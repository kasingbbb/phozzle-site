/* Phozzle website ad pixels + consent. Website only; the iOS app has no tracking.
   Nothing loads and no banner shows until at least one ID below is filled in.
   Nothing loads before the visitor taps "Accept". */
(function () {
  var IDS = {
    metaPixel: "",        // Meta Pixel ID, digits only, e.g. "1234567890123456"
    googleAds: "AW-18630450283",      // Google Ads tag, e.g. "AW-1234567890"
    googleAdsLabel: "98riCMCZ08odEOu42LNF",   // conversion label of the "App Store click" conversion, e.g. "AbC-D_efG-h12345"
    ga4: "G-PY0KFPVMG2",            // GA4 measurement ID, e.g. "G-ABCDE12345"
    tiktok: ""            // TikTok Pixel ID, e.g. "C1ABCDEFG2HIJKL3MNO"
  };
  var KEY = "phozzle_consent", on = false;
  var any = IDS.metaPixel || IDS.googleAds || IDS.ga4 || IDS.tiktok;

  // --- ct source: ?src=google_search | meta | tiktok (default "website"); sticks for the visit ---
  var src = "website";
  try {
    var q = new URLSearchParams(location.search).get("src");
    if (q && /^[a-z0-9_-]{1,32}$/i.test(q)) sessionStorage.setItem("phozzle_src", q.toLowerCase());
    src = sessionStorage.getItem("phozzle_src") || "website";
  } catch (e) {}
  // ct goes in the App Store link whether or not the visitor consented (it is not a cookie or pixel).
  var links = document.querySelectorAll('a[href*="apps.apple.com"]');
  for (var i = 0; i < links.length; i++) {
    links[i].href = "https://apps.apple.com/us/app/phozzle/id6835767692?ct=" + encodeURIComponent(src);
  }

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function load(url) { var s = document.createElement("script"); s.async = true; s.src = url; document.head.appendChild(s); }

  function start() {
    if (on || !any) return; on = true;
    if (IDS.metaPixel) {
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
      fbq("init", IDS.metaPixel); fbq("track", "PageView");
    }
    var gid = IDS.googleAds || IDS.ga4;
    if (gid) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag("js", new Date());
      if (IDS.googleAds) gtag("config", IDS.googleAds);
      if (IDS.ga4) gtag("config", IDS.ga4);   // sends page_view
      load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gid));
    }
    if (IDS.tiktok) {
      !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._t=ttq._t||{};ttq._t[e]=+new Date;var o=d.createElement("script");o.type="text/javascript";o.async=!0;o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};ttq.load(IDS.tiktok);ttq.page()}(window,document,"ttq");
    }
  }

  // --- App Store click event ---
  document.addEventListener("click", function (ev) {
    if (!on) return;
    var a = ev.target.closest && ev.target.closest('a[href*="apps.apple.com"]');
    if (!a) return;
    if (window.fbq) fbq("track", "Lead", { content_name: "app_store_click", source: src });
    if (window.gtag) {
      gtag("event", "app_store_click", { source: src, transport_type: "beacon" });
      if (IDS.googleAds && IDS.googleAdsLabel) gtag("event", "conversion", { send_to: IDS.googleAds + "/" + IDS.googleAdsLabel, transport_type: "beacon" });
    }
    if (window.ttq) ttq.track("ClickButton", { description: "app_store_click", source: src });
  }, true);

  // --- consent banner (shown to everyone, once; "Cookie settings" in the footer reopens it) ---
  function banner() {
    var d = document.createElement("div");
    d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie consent");
    d.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;max-width:560px;margin:0 auto;z-index:99;padding:14px 16px;border-radius:12px;background:#221c16;color:#f6f1e8;font:14px/1.5 -apple-system,BlinkMacSystemFont,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3)";
    d.innerHTML = 'This website can use cookies and pixels from Google, Meta and TikTok to measure our ads. The Phozzle app collects nothing. <a href="privacy.html#website" style="color:#e6c98a">Details</a><div style="margin-top:10px;display:flex;gap:10px"><button data-v="yes" style="padding:8px 16px;border-radius:8px;border:0;background:#f6f1e8;color:#221c16;font:600 14px inherit;cursor:pointer">Accept</button><button data-v="no" style="padding:8px 16px;border-radius:8px;border:1px solid #f6f1e8;background:transparent;color:#f6f1e8;font:600 14px inherit;cursor:pointer">Decline</button></div>';
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v"); if (!v) return;
      set(v); d.remove(); if (v === "yes") start(); else if (on) location.reload();
    });
    document.body.appendChild(d);
  }
  window.phozzleCookieSettings = function () { set(""); banner(); };

  if (!any) return;
  var c = get();
  if (c === "yes") start(); else if (c !== "no") banner();
  document.addEventListener("DOMContentLoaded", function () {
    var f = document.querySelectorAll("[data-cookie-settings]");
    for (var i = 0; i < f.length; i++) f[i].addEventListener("click", function (e) { e.preventDefault(); window.phozzleCookieSettings(); });
  });
})();
