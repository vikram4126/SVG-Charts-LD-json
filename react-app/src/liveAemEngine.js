/**
 * KPMG Atlas True Dynamic AEM Live Widget Generator
 * 
 * Generates 100% dynamic, self-contained widget code for Adobe Experience Manager (AEM).
 * 
 * CRITICAL DESIGN:
 * - ZERO hardcoded static numbers or rows (no baked-in table rows or static SVG points).
 * - Code fetches directly from the live API URL whenever the page is loaded anywhere.
 * - Dynamic SVG / Table and Schema.org JSON-LD are computed and rendered on-the-fly from live API response.
 * - Fully scoped container and variables so multiple widgets can be placed on the same AEM page.
 */

const ENDPOINT_MAP = {
  wacc_band_over_time: 'WACC_Values',
  wacc_params_table: 'WACC_Values',
  wacc_countries_table: 'WACC_Countries',
  wacc_subindustries_table: 'WACC_SubIndustries',
  wacc_full_grid: 'WACC_Values',
  multiples_columns_over_time: 'Multiples_Values',
  multiples_forecast_bars: 'Multiples_Values',
  multiples_countries_table: 'Multiples_Countries',
  multiples_subindustries_table: 'Multiples_SubIndustries',
  multiples_full_grid: 'Multiples_Values',
  mrp_3line_trend: 'MRP_BZ',
  mrp_tenure_step_curve: 'BZ_CreditSpread',
  mrp_full_page: 'MRP_BZ',
  crp_rating_lines: 'LRP_AverageOverTime',
  crp_countries_table: 'LRP_SelectedCountries',
  crp_bars_over_time: 'LRP_AverageLRPs',
  crp_full_page: 'LRP_AverageOverTime',
  ov_wacc_horiz: 'WACC_Values',
  ov_multiples_horiz: 'Multiples_Values',
  ov_mrp_trend: 'MRP_BZ',
  ov_crp_bars: 'LRP_AverageLRPs',
  ov_full_grid: 'WACC_Values'
};

export function generateLiveAemSnippet({
  templateId,
  category,
  sector,
  lang = 'EN',
  apiBaseUrl = 'https://live.kpmg-apps.de/DPS_Freemium_API/rest/Freemium',
  title,
  subtitle,
  renderedMarkup,
  schemaString,
  templateObj,
  pureZeroStatic = false
}) {
  const uid = 'kpmg_' + templateId + '_' + Math.random().toString(36).substring(2, 8);
  const endpoint = ENDPOINT_MAP[templateId] || 'WACC_Values';
  const cleanApiBase = (apiBaseUrl || 'https://live.kpmg-apps.de/DPS_Freemium_API/rest/Freemium').replace(/\/+$/, '');
  const apiUrl = `${cleanApiBase}/${endpoint}`;

  const defaultSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    "name": title || "KPMG Atlas Dataset",
    "inLanguage": lang === 'DE' ? 'de-DE' : 'en-US',
    "description": lang === 'DE' ? `${title || 'KPMG Atlas'} dynamischer Datensatz über KPMG Atlas API.` : `${title || 'KPMG Atlas'} dynamic dataset via KPMG Atlas API.`,
    "creator": {
      "@type": "Organization",
      "name": "KPMG Deal Advisory"
    },
    "distribution": {
      "@type": "DataDownload",
      "encodingFormat": "application/json",
      "contentUrl": apiUrl
    },
    "temporalCoverage": new Date().toISOString().substring(0, 10),
    "variableMeasured": templateId
  };
  const jsonLdContent = (pureZeroStatic || !schemaString) ? JSON.stringify(defaultSchema, null, 2) : schemaString;

  const headerComment = pureZeroStatic
    ? `<!-- ========================================================================= -->
<!-- KPMG Atlas Pure Dynamic Live Widget: ${title} -->
<!-- 100% Zero-Static: Loads with spinner & renders SVG, Table + Schema from API -->
<!-- Zero static HTML rows, zero baked-in SVG paths. Paste into AEM Embed component. -->
<!-- ========================================================================= -->`
    : `<!-- ========================================================================= -->
<!-- KPMG Atlas Dynamic Live Widget: ${title} -->
<!-- Hybrid Mode: Instant pre-rendered preview + Live API auto-sync on load -->
<!-- Paste directly into AEM Embed / Custom HTML Component -->
<!-- ========================================================================= -->`;

  const containerContent = pureZeroStatic
    ? `<div class="kpmg-loading-box">
      <span class="kpmg-spinner"></span>
      <span>${lang === 'DE' ? 'Lade Live-Daten von KPMG API...' : 'Loading live data from KPMG API...'}</span>
    </div>`
    : (renderedMarkup || `
    <div class="kpmg-loading-box">
      <span class="kpmg-spinner"></span>
      <span>${lang === 'DE' ? 'Lade Live-Daten von KPMG API...' : 'Loading live data from KPMG API...'}</span>
    </div>
    `);

  const snippet = `${headerComment}

<div id="${uid}" class="kpmg-atlas-live-widget" 
     data-api-url="${apiUrl}"
     data-template="${templateId}"
     data-sector="${sector}"
     data-lang="${lang}"
     style="position:relative; width:100%; font-family:'Open Sans', Arial, sans-serif; background:#FFFFFF; margin:0 0 24px 0; padding:0; box-sizing:border-box;">

  <style>
    #${uid} { --kpmg-heading-color: rgb(12, 35, 60); --kpmg-chart-title-color: rgb(102, 102, 102); --kpmg-cta-bg: #1e49e2; --kpmg-cta-bg-hover: #1537b0; --kpmg-cta-text: rgb(255, 255, 255); font-family: 'Open Sans', Arial, sans-serif; color: #1E293B; }
    #${uid} h3, #${uid} .kpmg-chart-title { font-size: 16px; font-family: 'Open Sans', sans-serif; margin: 0 0 10px 0; color: var(--kpmg-chart-title-color); font-weight: 700; font-style: normal; letter-spacing: normal; line-height: 1.5; }
    #${uid} .overview-dashboard-grid h3, #${uid} .overview-dashboard-grid .kpmg-chart-title { font-weight: 400; }
    #${uid} h3.kpmg-page-title, #${uid} .kpmg-page-title { font-size: 36px; font-family: 'Open Sans', sans-serif; margin: 0 0 24px 0; color: var(--kpmg-heading-color); font-weight: 700; font-style: normal; letter-spacing: normal; line-height: 1.5; }
    #${uid} h3.kpmg-page-title--center, #${uid} .kpmg-page-title--center { text-align: center; }
    #${uid} h3.kpmg-page-title:has(+ .kpmg-page-desc), #${uid} .kpmg-page-title:has(+ .kpmg-page-desc) { margin-bottom: 12px; }
    #${uid} p.kpmg-page-desc, #${uid} .kpmg-page-desc { font-size: 16px; font-family: 'Open Sans', sans-serif; font-weight: 400; font-style: normal; letter-spacing: normal; line-height: 1.5; color: var(--kpmg-chart-title-color); text-align: center; margin: 0 auto 32px auto; max-width: 960px; }
    #${uid} .kpmg-section-header { display: flex; align-items: center; justify-content: space-between; gap: 12px 16px; flex-wrap: wrap; margin: 0 0 28px 0; }
    #${uid} h5.kpmg-section-title, #${uid} .kpmg-section-title { font-family: 'Open Sans', sans-serif; font-size: 20px; line-height: 1.5; letter-spacing: normal; font-weight: 600; font-style: normal; color: var(--kpmg-heading-color); margin: 0; flex: 1 1 160px; min-width: 0; }
    #${uid} .kpmg-cta-btn { display: inline-flex; align-items: center; justify-content: center; background: var(--kpmg-cta-bg); color: var(--kpmg-cta-text); text-decoration: none; font-family: 'Open Sans', sans-serif; font-size: 16px; font-weight: 600; font-style: normal; letter-spacing: normal; line-height: 1.5; text-transform: uppercase; padding: 10px 20px; border-radius: 4px; white-space: nowrap; flex: 0 1 34%; min-width: 175px; box-sizing: border-box; transition: background 0.15s ease; }
    #${uid} .kpmg-cta-btn:hover { background: var(--kpmg-cta-bg-hover); color: var(--kpmg-cta-text); text-decoration: none; }
    #${uid} .overview-dashboard-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: 28px 24px; padding: 12px 0; }
    #${uid} .kpmg-dual-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap: 40px 30px; align-items: start; }
    #${uid} .overview-chart-card { background: #FFFFFF; border: none; border-radius: 0; padding: 12px 0; box-sizing: border-box; box-shadow: none; }
    @media (max-width: 900px) {
      #${uid} .overview-dashboard-grid, #${uid} .kpmg-dual-grid { gap: 20px; }
      #${uid} .overview-chart-card { padding: 8px 0; }
    }
    @media (max-width: 600px) {
      #${uid} { padding: 8px 4px; }
      #${uid} h3.kpmg-page-title, #${uid} .kpmg-page-title { font-size: 26px; margin-bottom: 18px; }
      #${uid} .overview-dashboard-grid, #${uid} .kpmg-dual-grid { grid-template-columns: 1fr; gap: 16px; padding: 6px 0; }
      #${uid} .overview-chart-card { padding: 6px 0; border-radius: 0; }
      #${uid} .kpmg-section-header { gap: 10px 12px; margin-bottom: 20px; }
      #${uid} .kpmg-cta-btn { flex: 1 1 100%; width: 100%; min-width: 0; }
    }
    #${uid} .atlas-table { width: 100%; border-collapse: collapse; font-size: 13px; margin: 4px 0; line-height: 21px; border-bottom: 1px solid #333333; }
    #${uid} .atlas-table tr { line-height: 21px; }
    #${uid} .atlas-table th { text-align: left; padding: 5px 8px; font-size: 11.5px; font-weight: 700; color: #666666; letter-spacing: 0.5px; text-transform: uppercase; border-bottom: 1.5px solid #CBD5E1; line-height: 21px; }
    #${uid} .atlas-table td { padding: 5px 8px; border-bottom: 1px solid #E2E8F0; color: #333333; font-weight: 400; line-height: 21px; }
    #${uid} .atlas-table tbody:last-child tr:last-child td, #${uid} .atlas-table tfoot tr:last-child td { border-bottom: 1px solid #333333; }
    #${uid} .atlas-table .num-col { text-align: right; font-weight: 400; color: #333333; line-height: 21px; }
    #${uid} .kpmg-loading-box { padding: 36px 20px; text-align: center; color: #64748B; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 10px; background: #F8FAFC; border-radius: 8px; border: 1px dashed #CBD5E1; }
    #${uid} .kpmg-spinner { width: 16px; height: 16px; border: 2px solid #CBD5E1; border-top-color: #00338D; border-radius: 50%; animation: kpmgSpin 0.8s linear infinite; display: inline-block; }
    #${uid} .kpmg-chart-tooltip { position: fixed; display: none; background: #1E293B; color: #FFFFFF; padding: 8px 12px; border-radius: 6px; font-size: 12px; line-height: 1.45; pointer-events: none; z-index: 9999999; box-shadow: 0 8px 24px rgba(0,0,0,0.35); white-space: nowrap; max-width: min(320px, calc(100vw - 48px)); box-sizing: border-box; }
    @media (max-width: 600px) {
      #${uid} .kpmg-chart-tooltip { white-space: normal; word-break: break-word; font-size: 11.5px; padding: 7px 11px; max-width: min(260px, calc(100vw - 48px)); }
    }
    #${uid} .kpmg-chart-tooltip.arrow-right::after { content: ''; display: block; position: absolute; top: var(--arrow-y, 50%); right: -6px; transform: translateY(-50%); width: 0; height: 0; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-left: 8px solid #1E293B; pointer-events: none; }
    #${uid} .kpmg-chart-tooltip.arrow-left::after { content: ''; display: block; position: absolute; top: var(--arrow-y, 50%); left: -6px; transform: translateY(-50%); width: 0; height: 0; border-top: 6px solid transparent; border-bottom: 6px solid transparent; border-right: 8px solid #1E293B; pointer-events: none; }
    #${uid} .kpmg-chart-tooltip.arrow-bottom::after { content: ''; display: block; position: absolute; bottom: -6px; left: var(--arrow-x, 50%); transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 8px solid #1E293B; pointer-events: none; }
    #${uid} .kpmg-chart-tooltip.arrow-top::after { content: ''; display: block; position: absolute; top: -6px; left: var(--arrow-x, 50%); transform: translateX(-50%); width: 0; height: 0; border-left: 6px solid transparent; border-right: 6px solid transparent; border-bottom: 8px solid #1E293B; pointer-events: none; }
    @keyframes kpmgSpin { to { transform: rotate(360deg); } }
  </style>

  <!-- Live Chart Container (${pureZeroStatic ? 'Zero-Static: Spinner placeholder, dynamically populated via API' : 'Pre-rendered for instantaneous 0ms display + auto-refreshed via live API'}) -->
  <div class="kpmg-stage-wrapper">
    ${containerContent}
  </div>

  <!-- Interactive Floating Tooltip -->
  <div class="kpmg-chart-tooltip"></div>

  <!-- Self-Contained Live Fetch & Render Script -->
  <script>
  (function() {
    var cId = "${uid}";
    var container = document.getElementById(cId);
    if (!container) return;
    var stage = container.querySelector(".kpmg-stage-wrapper");
    var tip = container.querySelector(".kpmg-chart-tooltip");

    var apiUrl = "${apiUrl}";
    var templateId = "${templateId}";
    var sector = "${sector}";
    var lang = "${lang}";
    var title = "${(title || '').replace(/"/g, '\\"')}";

    // Helper formatters
    function fmtPct(v) {
      var s = (Number(v) * 100).toFixed(2);
      return (lang === "DE" ? s.replace(".", ",") : s) + "%";
    }
    function fmtNum(v, d) {
      var s = Number(v).toFixed(d !== undefined ? d : 1);
      return lang === "DE" ? s.replace(".", ",") : s;
    }
    function fmtDateQ(iso) {
      if (!iso) return "";
      var d = new Date(iso);
      var q = Math.floor(d.getMonth() / 3) + 1;
      return "Q" + q + " " + d.getFullYear();
    }
    function fmtDateStr(iso) {
      var fallback = lang === "DE" ? "30.09.2026" : "30/09/2026";
      if (!iso) return fallback;
      var parts = String(iso).split("T")[0].split("-");
      if (parts.length !== 3) return fallback;
      return lang === "DE" ? (parts[2] + "." + parts[1] + "." + parts[0]) : (parts[2] + "/" + parts[1] + "/" + parts[0]);
    }
    function getLatestIsoDate(rows, field) {
      return (rows || []).reduce(function(m, r) { return (r[field] && r[field] > m) ? r[field] : m; }, "");
    }
    function getLatestRow(rows, predicate, dateField) {
      var df = dateField || "Date";
      return (rows || []).reduce(function(best, r) {
        if (predicate && !predicate(r)) return best;
        var d = r && r[df];
        if (!d) return best;
        return (!best || d > best[df]) ? r : best;
      }, null);
    }
    function fmtPageRate(val) {
      if (val == null) return "";
      return fmtNum(Number(val) * 100, 2) + (lang === "DE" ? " %" : "%");
    }
    function buildMrpPageDesc(mrpRows) {
      var mrpRow = getLatestRow(mrpRows, function(r) { return r.MRP != null; });
      var bzRow = getLatestRow(mrpRows, function(r) { return r.Basiszins != null; });
      var mrpDate = fmtDateStr(mrpRow && mrpRow.Date);
      var bzDate = fmtDateStr(bzRow && bzRow.Date);
      var mrpPct = fmtPageRate(mrpRow && mrpRow.MRP);
      var bzPct = fmtPageRate(bzRow && bzRow.Basiszins);
      return lang === "DE"
        ? ("Die von KPMG empfohlene Marktrisikoprämie für Deutschland zum " + mrpDate + " beträgt " + mrpPct + ". Der Basiszins für Deutschland zum " + bzDate + " beträgt " + bzPct + ".")
        : ("The market risk premium for Germany proposed by KPMG as at " + mrpDate + " is " + mrpPct + ".");
    }
    function buildCrpPageDesc(lrpRows) {
      var row =
        getLatestRow(lrpRows, function(r) { return r.Rating === "BBB" && r.Median != null; }) ||
        getLatestRow(lrpRows, function(r) { return r.Median != null; });
      var dateStr = fmtDateStr(row && row.Date);
      var rating = (row && row.Rating) || "BBB";
      var premium = fmtPageRate(row && row.Median);
      return lang === "DE"
        ? ("Die von uns ermittelte durchschnittliche Länderrisikoprämie zum " + dateStr + " bei einem Rating von " + rating + " beträgt " + premium + ".")
        : ("The average country risk premium determined by us as at " + dateStr + " for a " + rating + " rating is " + premium + ".");
    }
    var OVERVIEW_CTAS = {
      wacc: {
        DE: { heading: "Kapitalkosten", label: "Branchendaten", url: "https://kpmg.com/de/de/dienstleistungen/advisory/deals-und-performance/kapitalkosten-und-multiplikatoren.html#branchen" },
        EN: { heading: "Cost of capital", label: "Industry data", url: "https://kpmg.com/de/en/services/advisory/deals-and-performance/cost-of-capital-and-multiples.html#industries" }
      },
      multiples: {
        DE: { heading: "Marktmultiplikatoren", label: "Branchendaten", url: "https://kpmg.com/de/de/dienstleistungen/advisory/deals-und-performance/kapitalkosten-und-multiplikatoren.html#branchen" },
        EN: { heading: "Multiples", label: "Industry data", url: "https://kpmg.com/de/en/services/advisory/deals-and-performance/cost-of-capital-and-multiples.html#industries" }
      },
      mrp: {
        DE: { heading: "Marktrisikoprämie", label: "Marktdaten", url: "https://kpmg.com/de/de/dienstleistungen/advisory/deals-und-performance/marktrisikopraemie-und-basiszins.html" },
        EN: { heading: "Market risk premium", label: "Market data", url: "https://kpmg.com/de/en/services/advisory/deals-and-performance/market-risk-premium.html" }
      },
      crp: {
        DE: { heading: "Länderrisikoprämie", label: "Länderdaten", url: "https://kpmg.com/de/de/dienstleistungen/advisory/deals-und-performance/laenderrisikopraemie.html" },
        EN: { heading: "Country risk premium", label: "Country data", url: "https://kpmg.com/de/en/services/advisory/deals-and-performance/country-risk-premium.html" }
      }
    };
    function renderCardHeader(titleText, ctaKey, showCta) {
      if (!showCta || !OVERVIEW_CTAS[ctaKey]) {
        return '<h3 class="kpmg-chart-title">' + titleText + '</h3>';
      }
      var cta = OVERVIEW_CTAS[ctaKey][lang === "DE" ? "DE" : "EN"];
      return '<div class="kpmg-section-header">' +
        '<h5 class="kpmg-section-title">' + cta.heading + '</h5>' +
        '<a class="kpmg-cta-btn" href="' + cta.url + '">' + cta.label + '</a>' +
      '</div>' +
      '<h3 class="kpmg-chart-title">' + titleText + '</h3>';
    }
    function escapeXml(str) {
      if (!str) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
    }
    function approxSvgTextWidth(text) {
      var w = 0, s = String(text || "");
      for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        if ("ijlI.,:;!' ".indexOf(ch) !== -1) w += 3.0;
        else if ("frt-()[]".indexOf(ch) !== -1) w += 4.2;
        else if ("mwMWGOQ".indexOf(ch) !== -1) w += 8.6;
        else if (ch >= "A" && ch <= "Z") w += 7.0;
        else if ("ÄÖÜ".indexOf(ch) !== -1) w += 7.2;
        else if (ch >= "0" && ch <= "9") w += 6.3;
        else w += 6.1;
      }
      return w;
    }
    function buildCenteredSvgLegend(cfg) {
      var swatch = cfg.swatch || "box";
      var gap = cfg.gap || 22;
      var textColor = cfg.textColor || "#333333";
      var swW = swatch === "line" ? 24 : swatch === "band" ? 22 : 12;
      var swGap = 6;
      var widths = [], totalW = 0;
      for (var i = 0; i < cfg.items.length; i++) {
        var iw = swW + swGap + approxSvgTextWidth(cfg.items[i].label);
        widths.push(iw);
        totalW += iw + (i > 0 ? gap : 0);
      }
      var startX = Math.max(4, Math.round(cfg.centerX - totalW / 2));
      var curX = 0, body = "";
      for (var j = 0; j < cfg.items.length; j++) {
        var it = cfg.items[j];
        var x = Math.round(curX);
        curX += widths[j] + gap;
        var sym = "";
        if (swatch === "line") {
          sym = '<line x1="' + x + '" y1="0" x2="' + (x + swW) + '" y2="0" stroke="' + it.color + '" stroke-width="5"/>';
        } else if (swatch === "band") {
          var op = it.opacity != null ? (' fill-opacity="' + it.opacity + '"') : "";
          sym = '<rect x="' + x + '" y="-3" width="' + swW + '" height="6" fill="' + it.color + '"' + op + '/>';
        } else {
          sym = '<rect x="' + x + '" y="-9" width="' + swW + '" height="' + swW + '" fill="' + it.color + '"/>';
        }
        var textY = (swatch === "line" || swatch === "band") ? 4 : 1;
        body += sym + '<text x="' + (x + swW + swGap) + '" y="' + textY + '" font-size="11" fill="' + textColor + '">' + it.label + '</text>';
      }
      return '<g transform="translate(' + startX + ', ' + cfg.y + ')">' + body + '</g>';
    }

    // Floating Tooltip Event Listeners
    container.addEventListener("mousemove", function(e) {
      var t = e.target.closest("[data-tooltip]");
      if (t && tip) {
        tip.innerHTML = t.getAttribute("data-tooltip");
        tip.style.display = "block";
        var isMobile = window.innerWidth <= 600;
        var margin = isMobile ? 24 : 16;
        var tipW = tip.offsetWidth || (isMobile ? 240 : 210);
        var tipH = tip.offsetHeight || 65;

        var left, top, arrowClass, arrowX, arrowY;
        if (isMobile) {
          left = Math.max(margin, Math.min(window.innerWidth - tipW - margin, e.clientX - tipW / 2));
          top = e.clientY - tipH - 18;
          arrowClass = "arrow-bottom";
          if (top < 16) {
            top = e.clientY + 22;
            arrowClass = "arrow-top";
          }
          arrowX = Math.max(16, Math.min(tipW - 16, e.clientX - left));
          tip.style.setProperty("--arrow-x", arrowX + "px");
        } else {
          left = e.clientX + 14;
          arrowClass = "arrow-left";
          if (left + tipW > window.innerWidth - 20) {
            left = e.clientX - tipW - 14;
            arrowClass = "arrow-right";
          }
          if (left < 16) left = 16;
          top = e.clientY - tipH / 2;
          if (top < 16) top = 16;
          if (top + tipH > window.innerHeight - 16) top = window.innerHeight - tipH - 16;
          arrowY = Math.max(14, Math.min(tipH - 14, e.clientY - top));
          tip.style.setProperty("--arrow-y", arrowY + "px");
        }

        tip.style.left = left + "px";
        tip.style.top = top + "px";
        tip.style.transform = "none";
        tip.className = "kpmg-chart-tooltip " + arrowClass;
      } else if (tip) {
        tip.style.display = "none";
      }
    });
    container.addEventListener("mouseleave", function() { if (tip) tip.style.display = "none"; });

    // Helper sub-renderers
    function buildWaccBand(liveRows) {
      var rows = liveRows.filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      }).sort(function(a, b) { return a.Date_Data.localeCompare(b.Date_Data); });
      if (!rows.length) return "<p>Keine Daten für " + sector + "</p>";

      var w = 640, h = 360, pL = 62, pR = 30, pT = 25, pB = 85;
      var cW = w - pL - pR, cH = h - pT - pB;
      var minVal = 0.04, maxVal = 0.12;
      var scaleX = function(i) { return pL + (i / (rows.length - 1)) * cW; };
      var scaleY = function(v) { return pT + cH - ((v - minVal) / (maxVal - minVal)) * cH; };

      var gridLines = "";
      for (var v = 0.04; v <= 0.1201; v += 0.01) {
        var y = scaleY(v);
        gridLines += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + (pL - 8) + '" y="' + (y + 4) + '" fill="#666" font-size="10.5" text-anchor="end">' + fmtNum(v * 100, 2) + ' %</text>';
      }

      var upperPts = rows.map(function(r, i) { return scaleX(i) + "," + scaleY(r.WACC_Value_Upper); }).join(" ");
      var lowerPts = rows.slice().reverse().map(function(r, i) { return scaleX(rows.length - 1 - i) + "," + scaleY(r.WACC_Value_Lower); }).join(" ");
      var bandD = "M " + upperPts + " L " + lowerPts + " Z";
      var medD = rows.map(function(r, i) { return (i === 0 ? "M" : "L") + " " + scaleX(i) + " " + scaleY(r.WACC_Value_Median); }).join(" ");

      var xLabels = rows.map(function(r, i) {
        var parts = fmtDateQ(r.Date_Data).split(" ");
        return '<text x="' + scaleX(i) + '" y="' + (pT + cH + 16) + '" fill="#666" font-size="10.5" font-weight="500" text-anchor="middle">' + (parts[0] || "") + '</text>' +
               '<text x="' + scaleX(i) + '" y="' + (pT + cH + 29) + '" fill="#666" font-size="10" text-anchor="middle">' + (parts[1] || "") + '</text>';
      }).join("");

      var medianLabel = lang === "DE" ? "WACC Median" : "Median of WACC";
      var rangeLabel = lang === "DE" ? "WACC Bandbreite" : "Range of WACC";
      var titleText = sector + " - " + (lang === "DE" ? "Gewichtete durchschnittliche Kapitalkosten (WACC) im Zeitverlauf" : "Weighted average cost of capital over time");

      var rangeHits = rows.map(function(r, i) {
        var qHeader = fmtDateQ(r.Date_Data);
        var colW = cW / (rows.length - 1);
        var xL = scaleX(i) - colW / 2;
        var yTop = scaleY(r.WACC_Value_Upper), yBottom = scaleY(r.WACC_Value_Lower);
        var tipText = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + qHeader + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + rangeLabel + ": [" + fmtPct(r.WACC_Value_Lower) + ", " + fmtPct(r.WACC_Value_Upper) + "]</span></div>";
        return '<g class="has-tooltip" data-tooltip="' + tipText + '" style="cursor:pointer;"><rect x="' + xL + '" y="' + yTop + '" width="' + colW + '" height="' + Math.max(yBottom - yTop, 8) + '" fill="transparent"/></g>';
      }).join("");

      var medHits = rows.map(function(r, i) {
        var qHeader = fmtDateQ(r.Date_Data);
        var colW = cW / (rows.length - 1);
        var xL = scaleX(i) - colW / 2;
        var yMed = scaleY(r.WACC_Value_Median);
        var tipText = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'> " + qHeader + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + medianLabel + ": " + fmtPct(r.WACC_Value_Median) + "</span></div>";
        return '<g class="has-tooltip median-point" data-tooltip="' + tipText + '" style="cursor:pointer;"><rect x="' + xL + '" y="' + (yMed - 10) + '" width="' + colW + '" height="20" fill="transparent"/></g>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + titleText + '</h3>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (pT + cH) + '" x2="' + (w - pR) + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines +
          '<path d="' + bandD + '" fill="#00b8f5" fill-opacity="0.80"/>' +
          '<path d="' + medD + '" fill="none" stroke="#00338D" stroke-width="2.5"/>' +
          rangeHits + medHits + xLabels +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 66,
            swatch: "band",
            items: [
              { label: medianLabel, color: "#00338D" },
              { label: rangeLabel, color: "#00b8f5", opacity: "0.80" }
            ]
          }) +
          '<text x="9" y="' + (pT + cH/2) + '" fill="#666" font-size="11" transform="rotate(-90 9 ' + (pT + cH/2) + ')" text-anchor="middle">WACC (in %)</text>' +
        '</svg></div>';
    }

    function buildWaccParams(liveRows) {
      var rows = liveRows.filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      }).sort(function(a, b) { return a.Date_Data.localeCompare(b.Date_Data); });
      var latest = rows[rows.length - 1];
      if (!latest) return "<p>Keine Daten für " + sector + "</p>";

      var dObj = new Date(latest.Date_Data);
      var dateStr = (dObj.getDate() < 10 ? "0" : "") + dObj.getDate() + "." + ((dObj.getMonth() + 1) < 10 ? "0" : "") + (dObj.getMonth() + 1) + "." + dObj.getFullYear();
      var tableTitle = sector + " - " + (lang === "DE" ? "Gewichtete durchschnittliche Kapitalkosten (WACC) zum " : "Weighted average cost of capital as at ") + dateStr;

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + tableTitle + '</h3>' +
        '<table class="atlas-table">' +
          '<thead><tr><th colspan="2" style="color:#333; font-size:12.5px; font-weight:700; text-transform:none;">' + (lang === "DE" ? "Eigenkapitalkosten" : "Cost of Equity") + '</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>' + (lang === "DE" ? "Basiszinssatz" : "Risk-free rate") + '</td><td class="num-col">' + fmtPct(latest.Rf) + '</td></tr>' +
            '<tr><td>' + (lang === "DE" ? "Unverschuldetes Beta" : "Unlevered Beta") + '</td><td class="num-col">' + fmtNum(latest.UnlevBeta, 2) + '</td></tr>' +
            '<tr><td>' + (lang === "DE" ? "Verschuldetes Beta" : "Debt Beta") + '</td><td class="num-col">' + fmtNum(latest.BetaRelevered, 2) + '</td></tr>' +
            '<tr><td>' + (lang === "DE" ? "Marktrisikoprämie" : "Market risk premium") + '</td><td class="num-col">' + fmtPct(latest.MRP) + '</td></tr>' +
            '<tr style="border-top:1px solid #CBD5E1;"><td>' + (lang === "DE" ? "Verschuldete Eigenkapitalkosten" : "Levered cost of equity") + '</td><td class="num-col">' + fmtPct(latest.LevCostOfEquity) + '</td></tr>' +
            '<tr><td>' + (lang === "DE" ? "Durchschnittliche EK - Quote" : "Equity ratio") + '</td><td class="num-col">' + fmtPct(latest.Equity_ratio) + '</td></tr>' +
          '</tbody>' +
          '<thead><tr><th colspan="2" style="color:#333; font-size:12.5px; font-weight:700; text-transform:none;">' + (lang === "DE" ? "Fremdkapitalkosten" : "Cost of Debt") + '</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>' + (lang === "DE" ? "Basiszinssatz" : "Risk-free rate") + '</td><td class="num-col">' + fmtPct(latest.Rf) + '</td></tr>' +
            '<tr><td>Credit Spread</td><td class="num-col">' + fmtPct(latest.CreditSpread) + '</td></tr>' +
            '<tr><td>Tax Shield</td><td class="num-col">' + fmtPct(latest.TaxRate) + '</td></tr>' +
            '<tr style="border-top:1px solid #CBD5E1;"><td>' + (lang === "DE" ? "Fremdkapitalkosten" : "Cost of debt") + '</td><td class="num-col">' + fmtPct(latest.CostOfDebtAfterTax) + '</td></tr>' +
            '<tr><td>' + (lang === "DE" ? "Durchschnittliche FK - Quote" : "Debt ratio") + '</td><td class="num-col">' + fmtPct(latest.Debt_ratio) + '</td></tr>' +
          '</tbody>' +
          '<tfoot><tr style="border-top:1px solid #333; border-bottom:1px solid #333; font-weight:700;"><td style="color:#333; font-size:13px; font-weight:600; padding:5px 8px;">' + (lang === "DE" ? "Gewichtete durchschnittliche Kapitalkosten (WACC)*" : "Weighted Average Cost of Capital (WACC)*") + '</td><td class="num-col" style="font-size:13px; color:#333; font-weight:700; padding:5px 8px;">' + fmtPct(latest.WACC_Value_Median) + '</td></tr></tfoot>' +
        '</table>' +
        '<p style="font-size:11px; color:#666; margin-top:14px; line-height:1.45;">' + (lang === "DE" ? "*Der WACC entspricht dem Median der WACCs der einzelnen Unternehmen innerhalb der ausgewählten Branche und lässt sich daher nicht direkt aus den in dieser Tabelle dargestellten Durchschnittswerten der einzelnen WACC-Komponenten ableiten." : "*The WACC represents the median of the individual company WACCs within the selected industry and therefore cannot be directly derived from the average values of the individual WACC components presented in this table.") + '</p>' +
      '</div>';
    }

    function buildCountriesTable(liveRows, datasetKey) {
      var allRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      });
      var latestDate = allRows.reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var filtered = latestDate ? allRows.filter(function(r) { return r.Date_Data === latestDate; }) : allRows;
      var rows = filtered.sort(function(a, b) {
        return Number(b.N_Companies || 0) - Number(a.N_Companies || 0);
      }).slice(0, 10);
      var total = rows.reduce(function(s, r) { return s + (Number(r.N_Companies) || 0); }, 0);

      var trs = rows.map(function(r) {
        var ctryName = (lang === "DE" ? (r.Country_DE || r.Country_EN) : (r.Country_EN || r.Country_DE)) || r.Country || r.Ctry_Name_EN || "";
        return '<tr><td style="color:#333; font-weight:400; padding:5px 8px;">' + ctryName + '</td><td class="num-col" style="color:#333; font-weight:400; padding:5px 8px;">' + Number(r.N_Companies || 0).toLocaleString(lang === "DE" ? "de-DE" : "en-US") + '</td></tr>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + sector + ' - ' + (lang === "DE" ? "Herkunftsländer und die Anzahl der Unternehmen in der Vollversion" : "Origin of all companies included in the entire database") + '</h3>' +
        '<table class="atlas-table">' +
          '<thead><tr><th style="padding:5px 8px;">' + (lang === "DE" ? "Land" : "Country") + '</th><th style="text-align:right; padding:5px 8px;">' + (lang === "DE" ? "Anzahl Unternehmen" : "Number of Companies") + '</th></tr></thead>' +
          '<tbody>' + trs + '</tbody>' +
          '<tfoot><tr style="border-top:1.5px solid #CBD5E1; font-weight:700;"><td style="color:#333; font-weight:700; padding:5px 8px;">' + (lang === "DE" ? "Gesamt" : "Total") + '</td><td class="num-col" style="color:#333; font-weight:700; padding:5px 8px;">' + total.toLocaleString(lang === "DE" ? "de-DE" : "en-US") + '</td></tr></tfoot>' +
        '</table></div>';
    }

    function buildSubIndustriesTable(liveRows, datasetKey) {
      var allRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      });
      var latestDate = allRows.reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var filtered = latestDate ? allRows.filter(function(r) { return r.Date_Data === latestDate; }) : allRows;
      var rows = filtered.sort(function(a, b) {
        return Number(b.N_Companies || 0) - Number(a.N_Companies || 0);
      }).slice(0, 10);

      var trs = rows.map(function(r) {
        var name = (lang === "DE" ? (r.SimpleIndustry_DE || r.SubIndustry_DE || r.SimpleIndustry_EN || r.SubIndustry_EN) : (r.SimpleIndustry_EN || r.SubIndustry_EN)) || r.SubIndustry || r.SimpleIndustry || "";
        return '<tr><td style="color:#333; font-weight:400; padding:5px 8px;">' + name + '</td><td class="num-col" style="color:#333; font-weight:400; padding:5px 8px;">' + Number(r.N_Companies || 0).toLocaleString(lang === "DE" ? "de-DE" : "en-US") + '</td></tr>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + sector + ' - ' + (lang === "DE" ? "Sub-Sektoren und die Anzahl der Unternehmen in der Vollversion" : "Sub-sectors included in the entire database") + '</h3>' +
        '<table class="atlas-table">' +
          '<thead><tr><th style="padding:5px 8px;">' + (lang === "DE" ? "Sub-Industrien" : "Sub-Industry") + '</th><th style="text-align:right; padding:5px 8px;">' + (lang === "DE" ? "Anzahl Unternehmen" : "Number of Companies") + '</th></tr></thead>' +
          '<tbody>' + trs + '</tbody>' +
        '</table></div>';
    }

    function buildMrp3Line(liveRows, isDashboard, showCta) {
      var rows = (liveRows || []).slice().sort(function(a, b) { return (a.Date || "").localeCompare(b.Date || ""); });
      var w = 640, h = 360, pL = 41, pR = 25, pT = 30, pB = 85;
      var cW = w - pL - pR, cH = h - pT - pB;
      var minVal = 0.0, maxVal = 0.12;
      var scaleX = function(i) { return pL + (i / Math.max(rows.length - 1, 1)) * cW; };
      var scaleY = function(v) { return pT + cH - (v / maxVal) * cH; };

      var gridLines = "";
      for (var v = 0.0; v <= 0.1201; v += 0.02) {
        var y = scaleY(v);
        gridLines += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + (pL - 8) + '" y="' + (y + 4) + '" fill="#666" font-size="10.5" text-anchor="end">' + fmtNum(v * 100, 1) + ' %</text>';
      }

      var pathTotal = rows.map(function(r, i) { return (i === 0 ? "M" : "L") + " " + scaleX(i) + " " + scaleY(r.Gesamtrendite || 0); }).join(" ");
      var pathMrp = rows.map(function(r, i) { return (i === 0 ? "M" : "L") + " " + scaleX(i) + " " + scaleY(r.MRP || 0); }).join(" ");
      var pathRf = rows.map(function(r, i) { return (i === 0 ? "M" : "L") + " " + scaleX(i) + " " + scaleY(r.Basiszins || 0); }).join(" ");

      var xLabels = rows.map(function(r, i) {
        var d = new Date(r.Date);
        var m = ["Jan","Feb","Mrz","Apr","Mai","Jun","Jul","Aug","Sep","Okt","Nov","Dez"][d.getMonth()];
        return '<text x="' + scaleX(i) + '" y="' + (pT + cH + 16) + '" fill="#666" font-size="10" text-anchor="middle">' + (m || "") + ' ' + (d.getFullYear() ? d.getFullYear().toString().substring(2) : "") + '</text>';
      }).join("");

      var hitboxes = rows.map(function(r, i) {
        var parts = fmtDateQ(r.Date).split(" ");
        var qHeader = (parts[0] || "") + " " + (parts[1] || "");
        var colW = cW / Math.max(rows.length - 1, 1);
        var totalTipLabel = lang === "DE" ? "Gesamtrendite" : "Total rate of return";
        var mrpTipLabel = lang === "DE" ? "Marktrisikoprämie" : "Market risk premium";
        var rfTipLabel = lang === "DE" ? "Basiszins" : "Risk-free rate";
        var tipHtml = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:6px; font-size:12px;'>" + qHeader + "</div>" +
          "<div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0; margin-bottom:4px;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + totalTipLabel + ": <span style='color:#FFFFFF; font-weight:normal;'>" + fmtPct(r.Gesamtrendite) + "</span></span></div>" +
          "<div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0; margin-bottom:4px;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + mrpTipLabel + ": <span style='color:#FFFFFF; font-weight:normal;'>" + fmtPct(r.MRP) + "</span></span></div>" +
          "<div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#fd349c; border:1px solid #FFFFFF;'></span><span>" + rfTipLabel + ": <span style='color:#FFFFFF; font-weight:normal;'>" + fmtPct(r.Basiszins) + "</span></span></div>";

        return '<g class="has-tooltip mrp-col" data-tooltip="' + tipHtml + '" style="cursor:pointer;">' +
          '<rect x="' + (scaleX(i) - colW/2) + '" y="' + pT + '" width="' + colW + '" height="' + cH + '" fill="transparent"/>' +
        '</g>';
      }).join("");

      var totalLegendLabel = lang === "DE" ? "Gesamtrendite" : "Total rate of return";
      var mrpLegendLabel = lang === "DE" ? "Marktrisikoprämie" : "Market risk premium";
      var rfLegendLabel = lang === "DE" ? "Basiszins" : "Risk-free rate";

      var legend = buildCenteredSvgLegend({
        centerX: pL + cW / 2,
        y: pT + cH + 66,
        swatch: "line",
        items: [
          { label: totalLegendLabel, color: "#00338D" },
          { label: mrpLegendLabel, color: "#00b8f5" },
          { label: rfLegendLabel, color: "#fd349c" }
        ]
      });

      return '<div style="background:#fff; padding:6px 0;">' +
        renderCardHeader((lang === "DE" ? "Gesamtrendite, Basiszins und MRP für Deutschland im Zeitverlauf" : "Total rate of return, risk-free rate and market risk premium for Germany over time"), "mrp", showCta) +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (pT + cH) + '" x2="' + (w - pR) + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines +
          '<path d="' + pathTotal + '" fill="none" stroke="#00338D" stroke-width="2.5"/>' +
          '<path d="' + pathMrp + '" fill="none" stroke="#00b8f5" stroke-width="2.5"/>' +
          '<path d="' + pathRf + '" fill="none" stroke="#fd349c" stroke-width="2.5"/>' +
          hitboxes +
          xLabels +
          legend +
        '</svg></div>';
    }

    function buildTenureStepCurve(liveRows) {
      var rows = (liveRows || []).slice().sort(function(a, b) { return Number(a.Tenure) - Number(b.Tenure); });
      var w = 640, h = 360, pL = 54, pR = 25, pT = 30, pB = 85;
      var cW = w - pL - pR, cH = h - pT - pB;
      var minVal = 0.024, maxVal = 0.036;
      var maxTenure = 30;
      var scaleX = function(t) { return pL + ((t - 1) / (maxTenure - 1)) * cW; };
      var scaleY = function(v) { return pT + cH - ((v - minVal) / (maxVal - minVal)) * cH; };

      var gridLines = "";
      for (var v = 0.024; v <= 0.0361; v += 0.002) {
        var y = scaleY(v);
        gridLines += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + (pL - 8) + '" y="' + (y + 4) + '" fill="#666" font-size="10.5" text-anchor="end">' + fmtNum(v * 100, 1) + ' %</text>';
      }

      var stepPath = "";
      var colW = cW / (maxTenure - 1);
      var hitboxes = "";
      rows.forEach(function(r, i) {
        var x = scaleX(r.Tenure);
        var y = scaleY(r.BZ);
        stepPath += (i === 0 ? "M " : " L ") + x + " " + y;

        var tipHtml = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + r.Tenure + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#fd349c; border:1px solid #FFFFFF;'></span><span>" + (lang === "DE" ? "Laufzeitspezifischer Basiszins (gerundet): " : "Risk-free rate (rounded): ") + fmtPct(r.BZ) + "</span></div>";
        hitboxes += '<g class="has-tooltip tenure-pt" data-tooltip="' + tipHtml + '" style="cursor:pointer;">' +
                    '<rect x="' + (x - colW/2) + '" y="' + pT + '" width="' + colW + '" height="' + cH + '" fill="transparent"/>' +
                    '<circle class="tenure-glow" cx="' + x + '" cy="' + y + '" r="7" fill="#fd349c" opacity="0" pointer-events="none"/>' +
                    '<rect class="tenure-diamond" x="' + (x - 3) + '" y="' + (y - 3) + '" width="6" height="6" fill="#fd349c" transform="rotate(45 ' + x + ' ' + y + ')" pointer-events="none"/>' +
                    '</g>';
      });

      var xTicks = "";
      for (var t = 1; t <= 30; t++) {
        xTicks += '<text x="' + scaleX(t) + '" y="' + (pT + cH + 16) + '" fill="#666" font-size="9" text-anchor="middle">' + t + '</text>';
      }

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + (lang === "DE" ? "Laufzeitspezifische Basiszinsen" : "Current risk-free rates") + '</h3>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (pT + cH) + '" x2="' + (w - pR) + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines +
          '<path d="' + stepPath + '" fill="none" stroke="#7213ea" stroke-width="2.5"/>' +
          hitboxes + xTicks +
          '<text x="' + (w/2) + '" y="' + (pT + cH + 32) + '" fill="#666" font-size="11" text-anchor="middle">' + (lang === "DE" ? "Laufzeit (in Jahren)" : "Tenure (in years)") + '</text>' +
          '<text x="9" y="' + (pT + cH/2) + '" fill="#666" font-size="11" transform="rotate(-90 9 ' + (pT + cH/2) + ')" text-anchor="middle">' + (lang === "DE" ? "Basiszins" : "Risk-free rate") + '</text>' +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 66,
            swatch: "line",
            items: [{ label: (lang === "DE" ? "Laufzeitspezifischer Basiszins (gerundet)" : "Risk-free rate (rounded)"), color: "#7213ea" }]
          }) +
        '</svg></div>';
    }

    function buildCrpCountriesTable(liveRows) {
      var trs = (liveRows || []).map(function(r) {
        var ctry = (lang === "DE" ? (r.Ctry_Name_DE || r.Ctry_Name_EN) : r.Ctry_Name_EN) || r.Country;
        return '<tr>' +
          '<td style="color:#333; font-weight:400; padding:5px 8px;">' + (r.Rating || "") + '</td>' +
          '<td style="color:#333; font-weight:400; padding:5px 8px;">' + (ctry || "") + '</td>' +
          '<td class="num-col" style="color:#333; font-weight:400; text-align:right; padding:5px 8px;">' + fmtPct(r.CRP_6m) + '</td>' +
          '<td class="num-col" style="color:#333; font-weight:400; text-align:right; padding:5px 8px;">' + fmtPct(r.CRP_1y) + '</td>' +
          '<td class="num-col" style="color:#333; font-weight:400; text-align:right; padding:5px 8px;">' + fmtPct(r.CRP_2y) + '</td>' +
        '</tr>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + (lang === "DE" ? "Länderrisikoprämien für ausgewählte Länder" : "Country risk premium for selected countries at current reporting date") + '</h3>' +
        '<table class="atlas-table">' +
          '<thead>' +
            '<tr><th style="padding:5px 8px;">Rating</th><th style="padding:5px 8px;">' + (lang === "DE" ? "Land" : "Country") + '</th><th style="text-align:right; padding:5px 8px;">6M</th><th style="text-align:right; padding:5px 8px;">1J</th><th style="text-align:right; padding:5px 8px;">2J</th></tr>' +
          '</thead>' +
          '<tbody>' + trs + '</tbody>' +
        '</table></div>';
    }

    function buildCrpRatingLines(liveRows) {
      var ratings = ["BBB-", "BBB", "BBB+"];
      var dates = [];
      (liveRows || []).forEach(function(r) { if (dates.indexOf(r.Date) === -1) dates.push(r.Date); });
      dates.sort();

      var w = 640, h = 360, pL = 37, pR = 25, pT = 30, pB = 85;
      var cW = w - pL - pR, cH = h - pT - pB;
      var minVal = 0.006, maxVal = 0.020;
      var scaleX = function(i) { return pL + (i / Math.max(dates.length - 1, 1)) * cW; };
      var scaleY = function(v) { return pT + cH - ((v - minVal) / (maxVal - minVal)) * cH; };

      var gridLines = "";
      for (var v = 0.006; v <= 0.0201; v += 0.002) {
        var y = scaleY(v);
        gridLines += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + (pL - 8) + '" y="' + (y + 4) + '" fill="#666" font-size="10.5" text-anchor="end">' + fmtNum(v * 100, 1) + ' %</text>';
      }

      var colors = { "BBB-": "#00338D", "BBB": "#00b8f5", "BBB+": "#fd349c" };
      var lines = ratings.map(function(rCode) {
        var rRows = (liveRows || []).filter(function(r) { return r.Rating === rCode; }).sort(function(a, b) { return a.Date.localeCompare(b.Date); });
        var pathD = rRows.map(function(r, i) { return (i === 0 ? "M" : "L") + " " + scaleX(i) + " " + scaleY(r.Median || 0); }).join(" ");
        return '<path d="' + pathD + '" fill="none" stroke="' + colors[rCode] + '" stroke-width="2.5"/>';
      }).join("");

      var xLabels = dates.map(function(d, i) {
        var dt = new Date(d);
        var q = Math.floor(dt.getMonth() / 3) + 1;
        return '<text x="' + scaleX(i) + '" y="' + (pT + cH + 16) + '" fill="#666" font-size="10.5" font-weight="500" text-anchor="middle">Q' + q + '</text>' +
               '<text x="' + scaleX(i) + '" y="' + (pT + cH + 29) + '" fill="#666" font-size="10" text-anchor="middle">' + dt.getFullYear() + '</text>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + (lang === "DE" ? "Länderrisikoprämien für ausgewählte Ratings im Zeitverlauf" : "Country risk premium over time for countries with BBB rating codes") + '</h3>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (pT + cH) + '" x2="' + (w - pR) + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines + lines + xLabels +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 66,
            swatch: "line",
            items: [
              { label: "BBB-", color: "#00338D" },
              { label: "BBB", color: "#00b8f5" },
              { label: "BBB+", color: "#fd349c" }
            ]
          }) +
        '</svg></div>';
    }

    function buildOvCrpBars(liveRows, showCta) {
      var rows = liveRows || [];
      var order = ["CCC", "B", "BB", "BBB", "A", "AA"];
      var sortedRows = rows.slice().sort(function(a, b) {
        return order.indexOf(a.Rating) - order.indexOf(b.Rating);
      });

      var w = 640, h = 352, pL = 38, pR = 30, pT = 25, pB = 77;
      var cW = w - pL - pR, cH = h - pT - pB;
      var maxX = 0.09;
      var scaleX = function(v) { return pL + (v / maxX) * cW; };

      var gridLines = "";
      for (var v = 0; v <= 0.0901; v += 0.01) {
        var x = scaleX(v);
        gridLines += '<line x1="' + x + '" y1="' + pT + '" x2="' + x + '" y2="' + (pT + cH) + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<line x1="' + x + '" y1="' + (pT + cH) + '" x2="' + x + '" y2="' + (pT + cH + 4) + '" stroke="#CBD5E1" stroke-width="1"/>' +
                     '<text x="' + x + '" y="' + (pT + cH + 17) + '" fill="#666" font-size="11" text-anchor="middle">' + fmtNum(v * 100, 1) + '%</text>';
      }

      var crpLabel = lang === "DE" ? "Bandbreite der Länderrisikoprämie" : "Range of country risk premium";
      var rowH = cH / Math.max(sortedRows.length, 1);
      var bars = "";
      sortedRows.forEach(function(r, idx) {
        var y = pT + (idx + 0.5) * rowH;
        var x1 = scaleX(r.Min || 0), x2 = scaleX(r.Max || 0);
        var tipHtml = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + r.Rating + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + crpLabel + " [" + fmtPct(r.Min) + ", " + fmtPct(r.Max) + "]</span></div>";
        bars += '<text x="' + (pL - 10) + '" y="' + (y + 4) + '" fill="#666" font-size="12" font-weight="500" text-anchor="end">' + r.Rating + '</text>' +
                '<rect class="has-tooltip" data-tooltip="' + tipHtml + '" x="' + x1 + '" y="' + (y - 9) + '" width="' + Math.max(x2 - x1, 4) + '" height="18" fill="#00b8f5" style="cursor:pointer;"/>';
      });

      return '<div style="background:#fff; padding:6px 0;">' +
        renderCardHeader((lang === "DE" ? "Aktuelle Länderrisikoprämien je Rating" : "Current country risk premium per rating"), "crp", showCta) +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          gridLines + bars +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 62,
            textColor: "#666",
            items: [{ label: crpLabel, color: "#00b8f5" }]
          }) +
        '</svg></div>';
    }

    function buildMultiplesColumns(liveRows) {
      var sRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      });
      var dates = [];
      sRows.forEach(function(r) { if (dates.indexOf(r.Date_Data) === -1) dates.push(r.Date_Data); });
      dates.sort();

      var w = 620, h = 345, pL = 39, pR = 25, pT = 30, pB = 85;
      var cW = w - pL - pR, cH = h - pT - pB;

      var maxDataVal = 0;
      sRows.forEach(function(r) {
        var up = Number(r.Multiple_Value_Upper || 0);
        var lo = Number(r.Multiple_Value_Lower || 0);
        if (up > maxDataVal) maxDataVal = up;
        if (lo > maxDataVal) maxDataVal = lo;
      });

      var maxVal = 25.0;
      var step = 5.0;
      if (maxDataVal > 50.0) {
        maxVal = 60.0;
        step = 10.0;
        if (maxDataVal > 60.0) maxVal = Math.ceil(maxDataVal / 10) * 10;
      } else if (maxDataVal > 45.0) {
        maxVal = 50.0;
        step = 5.0;
      } else if (maxDataVal > 40.0) {
        maxVal = 45.0;
        step = 5.0;
      } else if (maxDataVal > 35.0) {
        maxVal = 40.0;
        step = 5.0;
      } else if (maxDataVal > 30.0) {
        maxVal = 35.0;
        step = 5.0;
      } else if (maxDataVal > 25.0) {
        maxVal = 30.0;
        step = 5.0;
      } else if (maxDataVal > 20.0) {
        maxVal = 25.0;
        step = 5.0;
      } else {
        maxVal = 20.0;
        step = 5.0;
      }

      var scaleY = function(v) { return pT + cH - (v / maxVal) * cH; };

      var gridLines = "";
      for (var v = 0; v <= maxVal + 0.01; v += step) {
        var y = scaleY(v);
        gridLines += '<line x1="' + pL + '" y1="' + y + '" x2="' + (w - pR) + '" y2="' + y + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + (pL - 8) + '" y="' + (y + 4) + '" fill="#666" font-size="10.5" text-anchor="end">' + fmtNum(v, 1) + ' x</text>';
      }

      var colGroupW = cW / Math.max(dates.length, 1);
      var barW = Math.min(colGroupW * 0.35, 18);

      var ebitLabel = lang === "DE" ? "EBIT Multiple Bandbreite" : "Range of EBIT multiples";
      var ebitdaLabel = lang === "DE" ? "EBITDA Multiple Bandbreite" : "Range of EBITDA multiples";

      var bars = dates.map(function(d, i) {
        var cx = pL + (i + 0.5) * colGroupW;
        var ebitda = sRows.find(function(x) { return x.Multiple_Name === "EBITDA-Multiple" && x.Date_Data === d; });
        var ebit = sRows.find(function(x) { return x.Multiple_Name === "EBIT-Multiple" && x.Date_Data === d; });

        var parts = fmtDateQ(d).split(" ");
        var qHeader = (parts[0] || "") + ", " + (parts[1] || "");

        var out = "";
        if (ebitda) {
          var y1 = scaleY(ebitda.Multiple_Value_Upper || 0), y0 = scaleY(ebitda.Multiple_Value_Lower || 0);
          var tipEbitda = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + qHeader + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + ebitdaLabel + " [" + fmtNum(ebitda.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebitda.Multiple_Value_Upper, 1) + "x]</span></div>";
          out += '<rect class="has-tooltip" data-tooltip="' + tipEbitda + '" x="' + (cx - barW - 2) + '" y="' + y1 + '" width="' + barW + '" height="' + Math.max(y0 - y1, 2) + '" fill="#00338D" style="cursor:pointer;"/>';
        }
        if (ebit) {
          var y1 = scaleY(ebit.Multiple_Value_Upper || 0), y0 = scaleY(ebit.Multiple_Value_Lower || 0);
          var tipEbit = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + qHeader + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + ebitLabel + " [" + fmtNum(ebit.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebit.Multiple_Value_Upper, 1) + "x]</span></div>";
          out += '<rect class="has-tooltip" data-tooltip="' + tipEbit + '" x="' + (cx + 2) + '" y="' + y1 + '" width="' + barW + '" height="' + Math.max(y0 - y1, 2) + '" fill="#00b8f5" style="cursor:pointer;"/>';
        }
        return out;
      }).join("");

      var xLabels = dates.map(function(d, i) {
        var cx = pL + (i + 0.5) * colGroupW;
        var dt = new Date(d);
        var q = Math.floor(dt.getMonth() / 3) + 1;
        return '<text x="' + cx + '" y="' + (pT + cH + 16) + '" fill="#666" font-size="10.5" font-weight="500" text-anchor="middle">Q' + q + '</text>' +
               '<text x="' + cx + '" y="' + (pT + cH + 29) + '" fill="#666" font-size="10" text-anchor="middle">' + dt.getFullYear() + '</text>';
      }).join("");

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + sector + ' - ' + (lang === "DE" ? "Multiplikatoren im Zeitverlauf" : "Average multiples over time") + '</h3>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (pT + cH) + '" x2="' + (w - pR) + '" y2="' + (pT + cH) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines + bars + xLabels +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 66,
            items: [
              { label: ebitdaLabel, color: "#00338D" },
              { label: ebitLabel, color: "#00b8f5" }
            ]
          }) +
        '</svg></div>';
    }

    function buildMultiplesForecastBars(liveRows) {
      var allRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      });
      var latestDate = allRows.reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var currentRows = allRows.filter(function(r) { return r.Date_Data === latestDate; });

      var horizons = [
        { label: lang === "DE" ? "+2J Prognose (2028)" : "+2 Year Estimate (2028)", date: "2028-12-31" },
        { label: lang === "DE" ? "+1J Prognose (2027)" : "+1 Year Estimate (2027)", date: "2027-12-31" },
        { label: lang === "DE" ? "Ist (2026)" : "Actual (2026)", date: "2026-12-31" }
      ];

      var w = 620, h = 280;
      var pL = lang === "DE" ? 118 : 134, pR = 30, pT = 20, pB = 80;
      var cW = w - pL - pR, cH = h - pT - pB;

      var maxDataX = 0;
      currentRows.forEach(function(r) {
        var up = Number(r.Multiple_Value_Upper || 0);
        var lo = Number(r.Multiple_Value_Lower || 0);
        if (up > maxDataX) maxDataX = up;
        if (lo > maxDataX) maxDataX = lo;
      });

      var maxX = 25.0;
      var stepX = 5.0;
      if (maxDataX > 50.0) { maxX = 60.0; stepX = 10.0; if (maxDataX > 60.0) maxX = Math.ceil(maxDataX / 10) * 10; }
      else if (maxDataX > 45.0) { maxX = 50.0; stepX = 5.0; }
      else if (maxDataX > 40.0) { maxX = 45.0; stepX = 5.0; }
      else if (maxDataX > 35.0) { maxX = 40.0; stepX = 5.0; }
      else if (maxDataX > 30.0) { maxX = 35.0; stepX = 5.0; }
      else if (maxDataX > 25.0) { maxX = 30.0; stepX = 5.0; }
      else if (maxDataX > 20.0) { maxX = 25.0; stepX = 5.0; }
      else { maxX = 20.0; stepX = 5.0; }

      var scaleX = function(v) { return pL + (v / maxX) * cW; };

      var gridLines = "";
      for (var v = 0; v <= maxX + 0.01; v += stepX) {
        var x = scaleX(v);
        gridLines += '<line x1="' + x + '" y1="' + pT + '" x2="' + x + '" y2="' + (h - pB) + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<text x="' + x + '" y="' + (h - pB + 16) + '" fill="#666" font-size="10.5" text-anchor="middle">' + fmtNum(v, 1) + ' x</text>';
      }

      var ebitLabel = lang === "DE" ? "EBIT Multiple Bandbreite" : "Range of EBIT multiples";
      var ebitdaLabel = lang === "DE" ? "EBITDA Multiple Bandbreite" : "Range of EBITDA multiples";

      var bars = "";
      horizons.forEach(function(hItem, idx) {
        var yCenter = pT + (idx + 0.5) * (cH / horizons.length);
        var ebitda = currentRows.find(function(r) { return r.Multiple_Name === "EBITDA-Multiple" && (r.Multiple_Date || "").startsWith(hItem.date.slice(0,4)); }) ||
                     currentRows.find(function(r) { return r.Multiple_Name === "EBITDA-Multiple"; });
        var ebit = currentRows.find(function(r) { return r.Multiple_Name === "EBIT-Multiple" && (r.Multiple_Date || "").startsWith(hItem.date.slice(0,4)); }) ||
                   currentRows.find(function(r) { return r.Multiple_Name === "EBIT-Multiple"; });

        bars += '<text x="' + (pL - 10) + '" y="' + (yCenter + 4) + '" fill="#333" font-size="11" font-weight="500" text-anchor="end">' + hItem.label + '</text>';

        if (ebitda) {
          var x1 = scaleX(ebitda.Multiple_Value_Lower || 0);
          var x2 = scaleX(ebitda.Multiple_Value_Upper || 0);
          var tip1 = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + hItem.label + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + ebitdaLabel + " [" + fmtNum(ebitda.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebitda.Multiple_Value_Upper, 1) + "x]</span></div>";
          bars += '<rect class="has-tooltip" data-tooltip="' + tip1 + '" x="' + x1 + '" y="' + (yCenter - 14) + '" width="' + Math.max(x2 - x1, 4) + '" height="11" fill="#00338D" style="cursor:pointer;"/>';
        }

        if (ebit) {
          var x1 = scaleX(ebit.Multiple_Value_Lower || 0);
          var x2 = scaleX(ebit.Multiple_Value_Upper || 0);
          var tip2 = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + hItem.label + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + ebitLabel + " [" + fmtNum(ebit.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebit.Multiple_Value_Upper, 1) + "x]</span></div>";
          bars += '<rect class="has-tooltip" data-tooltip="' + tip2 + '" x="' + x1 + '" y="' + (yCenter + 3) + '" width="' + Math.max(x2 - x1, 4) + '" height="11" fill="#00b8f5" style="cursor:pointer;"/>';
        }
      });

      var titleText = sector + " - " + (lang === "DE" ? "Multiplikatoren zum " : "Average multiples as at ") + fmtDateStr(latestDate);

      return '<div style="background:#fff; padding:6px 0;">' +
        '<h3 class="kpmg-chart-title">' + titleText + '</h3>' +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          '<line x1="' + pL + '" y1="' + pT + '" x2="' + pL + '" y2="' + (h - pB) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          '<line x1="' + pL + '" y1="' + (h - pB) + '" x2="' + (pL + cW) + '" y2="' + (h - pB) + '" stroke="#CBD5E1" stroke-width="1"/>' +
          gridLines + bars +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: h - 14,
            items: [
              { label: ebitdaLabel, color: "#00338D" },
              { label: ebitLabel, color: "#00b8f5" }
            ]
          }) +
        '</svg></div>';
    }

    function buildOvWaccHoriz(liveRows, showCta) {
      var latestDate = (liveRows || []).reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var items = (liveRows || []).filter(function(r) { return r.Date_Data === latestDate; });

      var w = 640, h = 382, pL = lang === "DE" ? 130 : 140, pR = 30, pT = 25, pB = 82;
      var cW = w - pL - pR, cH = h - pT - pB;
      var minX = 0.05, maxX = 0.12;
      var scaleX = function(v) { return pL + ((v - minX) / (maxX - minX)) * cW; };

      var gridLines = "";
      for (var v = 0.05; v <= 0.1201; v += 0.01) {
        var x = scaleX(v);
        gridLines += '<line x1="' + x + '" y1="' + pT + '" x2="' + x + '" y2="' + (pT + cH) + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<line x1="' + x + '" y1="' + (pT + cH) + '" x2="' + x + '" y2="' + (pT + cH + 4) + '" stroke="#CBD5E1" stroke-width="1"/>' +
                     '<text x="' + x + '" y="' + (pT + cH + 17) + '" fill="#666" font-size="10.5" text-anchor="middle">' + fmtNum(v * 100, 1) + '%</text>';
      }

      var rowH = cH / Math.max(items.length, 1);
      var rangeWaccLabel = lang === "DE" ? "WACC Bandbreite" : "Range of WACC";
      var bars = "";
      items.forEach(function(item, idx) {
        var y = pT + (idx + 0.5) * rowH;
        var x1 = scaleX(item.WACC_Value_Lower || 0), x2 = scaleX(item.WACC_Value_Upper || 0);
        var secName = (lang === "DE" && item.Sector_name_DE) ? item.Sector_name_DE : item.Sector_name_EN;
        var tipHtml = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + escapeXml(secName) + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + rangeWaccLabel + " [" + fmtPct(item.WACC_Value_Lower) + ", " + fmtPct(item.WACC_Value_Upper) + "]</span></div>";
        bars += '<text x="' + (pL - 10) + '" y="' + (y + 3) + '" fill="#666" font-size="10" text-anchor="end">' + escapeXml(secName) + '</text>' +
                '<rect class="has-tooltip" data-tooltip="' + tipHtml + '" x="' + x1 + '" y="' + (y - 4) + '" width="' + Math.max(x2 - x1, 4) + '" height="8" fill="#00338D" style="cursor:pointer;"/>';
      });

      return '<div style="background:#fff; padding:6px 0;">' +
        renderCardHeader((lang === "DE" ? "Aktuell gewichtete durchschnittliche Kapitalkosten (WACC)" : "Current weighted average cost of capital (WACC)"), "wacc", showCta) +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          gridLines + bars +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 62,
            textColor: "#666",
            items: [{ label: rangeWaccLabel, color: "#00338D" }]
          }) +
        '</svg></div>';
    }

    function buildOvMultiplesHoriz(liveRows, showCta) {
      var latestDate = (liveRows || []).reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var allRows = (liveRows || []).filter(function(r) { return r.Date_Data === latestDate; });
      var secKey = lang === "DE" ? "Sector_name_DE" : "Sector_name_EN";
      var sectors = [];
      allRows.forEach(function(r) {
        var s = r[secKey] || r.Sector_name_EN;
        if (s && sectors.indexOf(s) === -1) sectors.push(s);
      });

      var w = 640, h = 382, pL = lang === "DE" ? 130 : 140, pR = 30, pT = 25, pB = 82;
      var cW = w - pL - pR, cH = h - pT - pB;
      var maxX = 60.0;
      var scaleX = function(v) { return pL + (v / maxX) * cW; };

      var gridLines = "";
      for (var v = 0; v <= 60.01; v += 10.0) {
        var x = scaleX(v);
        gridLines += '<line x1="' + x + '" y1="' + pT + '" x2="' + x + '" y2="' + (pT + cH) + '" stroke="#E2E8F0" stroke-width="1"/>' +
                     '<line x1="' + x + '" y1="' + (pT + cH) + '" x2="' + x + '" y2="' + (pT + cH + 4) + '" stroke="#CBD5E1" stroke-width="1"/>' +
                     '<text x="' + x + '" y="' + (pT + cH + 17) + '" fill="#666" font-size="10.5" text-anchor="middle">' + fmtNum(v, 1) + ' x</text>';
      }

      var ebitLabel = lang === "DE" ? "EBIT Multiple Bandbreite" : "Range of EBIT multiples";
      var ebitdaLabel = lang === "DE" ? "EBITDA Multiple Bandbreite" : "Range of EBITDA multiples";

      var rowH = cH / Math.max(sectors.length, 1);
      var bars = "";
      sectors.forEach(function(sec, idx) {
        var y = pT + (idx + 0.5) * rowH;
        var ebitda = allRows.find(function(r) { return (r[secKey] === sec || r.Sector_name_EN === sec) && r.Multiple_Name === "EBITDA-Multiple"; });
        var ebit = allRows.find(function(r) { return (r[secKey] === sec || r.Sector_name_EN === sec) && r.Multiple_Name === "EBIT-Multiple"; });

        bars += '<text x="' + (pL - 10) + '" y="' + (y + 3) + '" fill="#666" font-size="10" text-anchor="end">' + escapeXml(sec) + '</text>';
        if (ebit) {
          var x1 = scaleX(ebit.Multiple_Value_Lower || 0), x2 = scaleX(ebit.Multiple_Value_Upper || 0);
          var ebitTip = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + escapeXml(sec) + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00b8f5; border:1px solid #FFFFFF;'></span><span>" + ebitLabel + " [" + fmtNum(ebit.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebit.Multiple_Value_Upper, 1) + "x]</span></div>";
          bars += '<rect class="has-tooltip" data-tooltip="' + ebitTip + '" x="' + x1 + '" y="' + (y - 6) + '" width="' + Math.max(x2 - x1, 4) + '" height="5" fill="#00b8f5" style="cursor:pointer;"/>';
        }
        if (ebitda) {
          var x1 = scaleX(ebitda.Multiple_Value_Lower || 0), x2 = scaleX(ebitda.Multiple_Value_Upper || 0);
          var ebitdaTip = "<div style='font-weight:700; color:#FFFFFF; margin-bottom:5px; font-size:12px;'>" + escapeXml(sec) + "</div><div style='display:flex; align-items:center; gap:6px; font-size:11.5px; color:#E2E8F0;'><span style='display:inline-block; width:10px; height:10px; background:#00338D; border:1px solid #FFFFFF;'></span><span>" + ebitdaLabel + " [" + fmtNum(ebitda.Multiple_Value_Lower, 1) + "x, " + fmtNum(ebitda.Multiple_Value_Upper, 1) + "x]</span></div>";
          bars += '<rect class="has-tooltip" data-tooltip="' + ebitdaTip + '" x="' + x1 + '" y="' + (y + 1) + '" width="' + Math.max(x2 - x1, 4) + '" height="5" fill="#00338D" style="cursor:pointer;"/>';
        }
      });

      return '<div style="background:#fff; padding:6px 0;">' +
        renderCardHeader((lang === "DE" ? "Aktuelle Branchenmultiplikatoren" : "Current Industry Multiple Ranges"), "multiples", showCta) +
        '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%; height:auto;">' +
          gridLines + bars +
          buildCenteredSvgLegend({
            centerX: pL + cW / 2,
            y: pT + cH + 62,
            textColor: "#666",
            items: [
              { label: ebitLabel, color: "#00b8f5" },
              { label: ebitdaLabel, color: "#00338D" }
            ]
          }) +
        '</svg></div>';
    }

    // Dynamic Chart Generator Router: Returns complete SVG/Table HTML for individual charts
    function renderDynamic(liveRows) {
      if (templateId === "wacc_band_over_time") return buildWaccBand(liveRows);
      if (templateId === "wacc_params_table") return buildWaccParams(liveRows);
      if (templateId === "wacc_countries_table") return buildCountriesTable(liveRows, "WACC_Countries");
      if (templateId === "wacc_subindustries_table") return buildSubIndustriesTable(liveRows, "WACC_SubIndustries");
      if (templateId === "multiples_columns_over_time") return buildMultiplesColumns(liveRows);
      if (templateId === "multiples_forecast_bars") return buildMultiplesForecastBars(liveRows);
      if (templateId === "multiples_countries_table") return buildCountriesTable(liveRows, "Multiples_Countries");
      if (templateId === "multiples_subindustries_table") return buildSubIndustriesTable(liveRows, "Multiples_SubIndustries");
      if (templateId === "mrp_3line_trend") return buildMrp3Line(liveRows, false);
      if (templateId === "ov_mrp_trend") return buildMrp3Line(liveRows, true);
      if (templateId === "mrp_tenure_step_curve") return buildTenureStepCurve(liveRows);
      if (templateId === "crp_rating_lines") return buildCrpRatingLines(liveRows);
      if (templateId === "crp_countries_table") return buildCrpCountriesTable(liveRows);
      if (templateId === "crp_bars_over_time" || templateId === "ov_crp_bars") return buildOvCrpBars(liveRows);
      if (templateId === "ov_wacc_horiz") return buildOvWaccHoriz(liveRows);
      if (templateId === "ov_multiples_horiz") return buildOvMultiplesHoriz(liveRows);
      return null;
    }

  // Dynamic Schema.org Generator: Reconstructs fresh observations directly from live API data
  function buildDynamicObservations(liveRows, secondaryRows) {
    var obs = [];
    var isDE = lang === "DE";

    if (templateId === "mrp_3line_trend" || templateId === "mrp_full_page") {
      (liveRows || []).forEach(function(r) {
        if (!r.Date) return;
        obs.push({
          "@type": "Dataset",
          "name": isDE ? ("Deutschland Bewertungssätze (" + fmtDateQ(r.Date) + ")") : ("Germany Valuation Rates (" + fmtDateQ(r.Date) + ")"),
          "temporalCoverage": r.Date.split("T")[0],
          "variableMeasured": [
            { "@type": "PropertyValue", "name": isDE ? "Gesamtrendite" : "Total Return (Gesamtrendite)", "value": Number((r.Gesamtrendite * 100).toFixed(2)), "unitText": "%" },
            { "@type": "PropertyValue", "name": isDE ? "Basiszinssatz" : "Base Rate (Basiszins)", "value": Number((r.Basiszins * 100).toFixed(2)), "unitText": "%" },
            { "@type": "PropertyValue", "name": isDE ? "Marktrisikoprämie" : "Market Risk Premium (MRP)", "value": Number((r.MRP * 100).toFixed(2)), "unitText": "%" }
          ]
        });
      });
    }

    if (templateId === "mrp_tenure_step_curve" || (templateId === "mrp_full_page" && secondaryRows)) {
      var stepRows = templateId === "mrp_full_page" ? secondaryRows : liveRows;
      if (Array.isArray(stepRows) && stepRows.length > 0) {
        obs.push({
          "@type": "Dataset",
          "name": isDE ? "Basiszinssatzkurve nach Laufzeit" : "Risk-Free Rates Curve by Tenure",
          "variableMeasured": stepRows.map(function(r) {
            return {
              "@type": "PropertyValue",
              "name": isDE ? ("Laufzeit " + r.Tenure + " Jahr(e)") : ("Tenure " + r.Tenure + " Year(s)"),
              "value": Number((r.BZ * 100).toFixed(2)),
              "unitText": "%"
            };
          })
        });
      }
    }

    if (templateId === "crp_rating_lines" || templateId === "crp_full_page") {
      (liveRows || []).forEach(function(r) {
        if (!r.Date) return;
        obs.push({
          "@type": "Dataset",
          "name": isDE ? ("Länderrisikoprämie: Rating " + r.Rating + " (" + fmtDateQ(r.Date) + ")") : ("Country Risk Premium: Rating " + r.Rating + " (" + fmtDateQ(r.Date) + ")"),
          "temporalCoverage": r.Date.split("T")[0],
          "variableMeasured": [
            { "@type": "PropertyValue", "name": "CRP (" + r.Rating + ")", "value": Number((r.Median * 100).toFixed(2)), "unitText": "%" }
          ]
        });
      });
    }

    if (templateId === "crp_countries_table" || (templateId === "crp_full_page" && secondaryRows)) {
      var cRows = templateId === "crp_full_page" ? secondaryRows : liveRows;
      if (Array.isArray(cRows)) {
        cRows.forEach(function(r) {
          var ctry = isDE ? (r.Ctry_Name_DE || r.Ctry_Name_EN || r.Country) : (r.Ctry_Name_EN || r.Country);
          obs.push({
            "@type": "Dataset",
            "name": ctry + " (Rating " + r.Rating + ")",
            "variableMeasured": [
              { "@type": "PropertyValue", "name": isDE ? "Länderrisikoprämie 6 Monate" : "6 Months CRP", "value": Number((r.CRP_6m * 100).toFixed(2)), "unitText": "%" },
              { "@type": "PropertyValue", "name": isDE ? "Länderrisikoprämie 1 Jahr" : "1 Year CRP", "value": Number((r.CRP_1y * 100).toFixed(2)), "unitText": "%" },
              { "@type": "PropertyValue", "name": isDE ? "Länderrisikoprämie 2 Jahre" : "2 Years CRP", "value": Number((r.CRP_2y * 100).toFixed(2)), "unitText": "%" }
            ]
          });
        });
      }
    }

    if (templateId === "wacc_band_over_time" || templateId === "wacc_full_grid") {
      var sRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      }).sort(function(a, b) { return a.Date_Data.localeCompare(b.Date_Data); });
      sRows.forEach(function(r) {
        obs.push({
          "@type": "Dataset",
          "name": sector + " - " + fmtDateQ(r.Date_Data),
          "temporalCoverage": r.Date_Data ? r.Date_Data.split("T")[0] : "",
          "variableMeasured": [
            {
              "@type": "PropertyValue",
              "name": isDE ? "Median des WACC" : "Median of WACC",
              "value": Number((r.WACC_Value_Median * 100).toFixed(2)),
              "minValue": Number((r.WACC_Value_Lower * 100).toFixed(2)),
              "maxValue": Number((r.WACC_Value_Upper * 100).toFixed(2)),
              "unitText": "%"
            }
          ]
        });
      });
    }

    if (templateId === "multiples_columns_over_time" || templateId === "multiples_forecast_bars" || templateId === "multiples_full_grid") {
      var mRows = (liveRows || []).filter(function(d) {
        return d.Sector_name_EN === sector || d.Sector_name_DE === sector;
      }).sort(function(a, b) { return (a.Date_Data || "").localeCompare(b.Date_Data || ""); });
      mRows.forEach(function(r) {
        var label = r.Date_Data ? fmtDateQ(r.Date_Data) : (r.Year || "");
        obs.push({
          "@type": "Dataset",
          "name": sector + " " + (r.Multiple_Type || "Multiples") + " (" + label + ")",
          "temporalCoverage": r.Date_Data ? r.Date_Data.split("T")[0] : (r.Year || ""),
          "variableMeasured": [
            {
              "@type": "PropertyValue",
              "name": (r.Multiple_Type || "Multiple") + " (Lower)",
              "value": Number(r.Multiple_Value_Lower || 0),
              "unitText": "x"
            },
            {
              "@type": "PropertyValue",
              "name": (r.Multiple_Type || "Multiple") + " (Upper)",
              "value": Number(r.Multiple_Value_Upper || 0),
              "unitText": "x"
            }
          ]
        });
      });
    }

    if (templateId === "ov_full_grid" || templateId === "ov_wacc_horiz") {
      var wRows = (liveRows || []).slice();
      var latestDate = wRows.reduce(function(m, r) { return (r.Date_Data && r.Date_Data > m) ? r.Date_Data : m; }, "");
      var items = wRows.filter(function(r) { return r.Date_Data === latestDate; });
      items.forEach(function(r) {
        var sec = isDE ? (r.Sector_name_DE || r.Sector_name_EN) : r.Sector_name_EN;
        obs.push({
          "@type": "Dataset",
          "name": sec + " WACC (" + (latestDate ? latestDate.split("T")[0] : "") + ")",
          "variableMeasured": [
            { "@type": "PropertyValue", "name": "WACC Lower", "value": Number((r.WACC_Value_Lower * 100).toFixed(2)), "unitText": "%" },
            { "@type": "PropertyValue", "name": "WACC Upper", "value": Number((r.WACC_Value_Upper * 100).toFixed(2)), "unitText": "%" }
          ]
        });
      });
    }

    return obs;
  }

  // Dynamic Schema.org Generator: Injects fresh JSON-LD into DOM directly from live API data
  function updateDynamicSchema(liveRows, secondaryRows) {
    var schemaEl = document.getElementById("schema_" + cId);
    if (!schemaEl) {
      schemaEl = document.createElement("script");
      schemaEl.type = "application/ld+json";
      schemaEl.id = "schema_" + cId;
      document.head.appendChild(schemaEl);
    }

    var dynamicObs = buildDynamicObservations(liveRows, secondaryRows);
    var baseObj = null;
    try {
      if (schemaEl.textContent) {
        baseObj = JSON.parse(schemaEl.textContent);
      }
    } catch (e) {}

    var schemaObj = {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "name": (baseObj && baseObj.name) || "${(title || '').replace(/"/g, '\\"')}",
      "inLanguage": lang === "DE" ? "de-DE" : "en-US",
      "description": (baseObj && baseObj.description) || "${lang === 'DE' ? 'Strukturierter Datensatz veröffentlicht über KPMG Atlas.' : 'Structured dataset published via KPMG Atlas.'}",
      "creator": { "@type": "Organization", "name": "KPMG Deal Advisory" },
      "distribution": {
        "@type": "DataDownload",
        "encodingFormat": "application/json",
        "contentUrl": apiUrl
      },
      "temporalCoverage": new Date().toISOString().substring(0, 10),
      "hasPart": (dynamicObs && dynamicObs.length > 0) ? dynamicObs : (baseObj && baseObj.hasPart ? baseObj.hasPart : [])
    };
    schemaEl.textContent = JSON.stringify(schemaObj, null, 2);
  }

  // Live Fetch API Execution (Simple GET requests without preflight headers to avoid CORS OPTIONS rejection)
  function syncLiveApi() {
    if (templateId === "wacc_full_grid") {
      var u1 = "${cleanApiBase}/WACC_Values";
      var u2 = "${cleanApiBase}/WACC_Countries";
      var u3 = "${cleanApiBase}/WACC_SubIndustries";
      Promise.all([
        fetch(u1).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u2).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u3).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      ]).then(function(resArr) {
        var waccRows = resArr[0], ctryRows = resArr[1], subRows = resArr[2];
        if (stage) {
          var bandSlot = stage.querySelector('[data-widget-slot="wacc_band"]');
          var ctrySlot = stage.querySelector('[data-widget-slot="wacc_countries"]');
          var paramsSlot = stage.querySelector('[data-widget-slot="wacc_params"]');
          var subSlot = stage.querySelector('[data-widget-slot="wacc_subindustries"]');
          if (bandSlot && ctrySlot && paramsSlot && subSlot) {
            bandSlot.innerHTML = buildWaccBand(waccRows);
            ctrySlot.innerHTML = buildCountriesTable(ctryRows, "WACC_Countries");
            paramsSlot.innerHTML = buildWaccParams(waccRows);
            subSlot.innerHTML = buildSubIndustriesTable(subRows, "WACC_SubIndustries");
          } else {
            stage.innerHTML = '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap:40px 30px;">' +
              '<div data-widget-slot="wacc_band" style="padding:6px 0;">' + buildWaccBand(waccRows) + '</div>' +
              '<div data-widget-slot="wacc_countries" style="padding:6px 0;">' + buildCountriesTable(ctryRows, "WACC_Countries") + '</div>' +
              '<div data-widget-slot="wacc_params" style="padding:6px 0;">' + buildWaccParams(waccRows) + '</div>' +
              '<div data-widget-slot="wacc_subindustries" style="padding:6px 0;">' + buildSubIndustriesTable(subRows, "WACC_SubIndustries") + '</div>' +
            '</div>';
          }
        }
        updateDynamicSchema(waccRows);
      }).catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] WACC Full sync skipped:", err.message);
      });
      return;
    }

    if (templateId === "multiples_full_grid") {
      var u1 = "${cleanApiBase}/Multiples_Values";
      var u2 = "${cleanApiBase}/Multiples_Countries";
      var u3 = "${cleanApiBase}/Multiples_SubIndustries";
      Promise.all([
        fetch(u1).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u2).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u3).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      ]).then(function(resArr) {
        var multRows = resArr[0], ctryRows = resArr[1], subRows = resArr[2];
        if (stage) {
          var colSlot = stage.querySelector('[data-widget-slot="multiples_columns"]');
          var ctrySlot = stage.querySelector('[data-widget-slot="multiples_countries"]');
          var fcastSlot = stage.querySelector('[data-widget-slot="multiples_forecast"]');
          var subSlot = stage.querySelector('[data-widget-slot="multiples_subindustries"]');
          if (colSlot && ctrySlot && fcastSlot && subSlot) {
            colSlot.innerHTML = buildMultiplesColumns(multRows);
            ctrySlot.innerHTML = buildCountriesTable(ctryRows, "Multiples_Countries");
            fcastSlot.innerHTML = buildMultiplesForecastBars(multRows);
            subSlot.innerHTML = buildSubIndustriesTable(subRows, "Multiples_SubIndustries");
          } else {
            stage.innerHTML = '<div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap:40px 30px;">' +
              '<div data-widget-slot="multiples_columns" style="padding:6px 0;">' + buildMultiplesColumns(multRows) + '</div>' +
              '<div data-widget-slot="multiples_countries" style="padding:6px 0;">' + buildCountriesTable(ctryRows, "Multiples_Countries") + '</div>' +
              '<div data-widget-slot="multiples_forecast" style="padding:6px 0;">' + buildMultiplesForecastBars(multRows) + '</div>' +
              '<div data-widget-slot="multiples_subindustries" style="padding:6px 0;">' + buildSubIndustriesTable(subRows, "Multiples_SubIndustries") + '</div>' +
            '</div>';
          }
        }
        updateDynamicSchema(multRows);
      }).catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] Multiples Full sync skipped:", err.message);
      });
      return;
    }

    if (templateId === "mrp_full_page") {
      var u1 = "${cleanApiBase}/MRP_BZ";
      var u2 = "${cleanApiBase}/BZ_CreditSpread";
      Promise.all([
        fetch(u1).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u2).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      ]).then(function(resArr) {
        var mrpRows = resArr[0], bzRows = resArr[1];
        var mrpDateStr = fmtDateStr(getLatestIsoDate(mrpRows, "Date"));
        var mrpHeading = lang === "DE" ? ("Marktrisikoprämie zum " + mrpDateStr) : ("Market risk premium as at " + mrpDateStr);
        var mrpDesc = buildMrpPageDesc(mrpRows);
        if (stage) {
          var hSlot = stage.querySelector('[data-widget-slot="page_heading"]');
          var dSlot = stage.querySelector('[data-widget-slot="page_desc"]');
          var tSlot = stage.querySelector('[data-widget-slot="mrp_trend"]');
          var sSlot = stage.querySelector('[data-widget-slot="mrp_step"]');
          if (tSlot && sSlot) {
            if (hSlot) hSlot.textContent = mrpHeading;
            if (dSlot) dSlot.textContent = mrpDesc;
            tSlot.innerHTML = buildMrp3Line(mrpRows, false);
            sSlot.innerHTML = buildTenureStepCurve(bzRows);
          } else {
            stage.innerHTML = '<div style="background:#fff; padding:0;">' +
              '<h3 class="kpmg-page-title kpmg-page-title--center" data-widget-slot="page_heading">' + mrpHeading + '</h3>' +
              '<p class="kpmg-page-desc" data-widget-slot="page_desc">' + mrpDesc + '</p>' +
              '<div class="kpmg-dual-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap:40px 30px; align-items:start;">' +
                '<div data-widget-slot="mrp_trend" style="padding:6px 0;">' + buildMrp3Line(mrpRows, false) + '</div>' +
                '<div data-widget-slot="mrp_step" style="padding:6px 0;">' + buildTenureStepCurve(bzRows) + '</div>' +
              '</div></div>';
          }
        }
        updateDynamicSchema(mrpRows, bzRows);
      }).catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] MRP Full sync skipped:", err.message);
      });
      return;
    }

    if (templateId === "crp_full_page") {
      var u1 = "${cleanApiBase}/LRP_AverageOverTime";
      var u2 = "${cleanApiBase}/LRP_SelectedCountries";
      Promise.all([
        fetch(u1).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u2).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      ]).then(function(resArr) {
        var lrpRows = resArr[0], ctryRows = resArr[1];
        var crpDateStr = fmtDateStr(getLatestIsoDate(lrpRows, "Date"));
        var crpHeading = lang === "DE" ? ("Länderrisikoprämien zum " + crpDateStr) : ("Country risk premia as at " + crpDateStr);
        var crpDesc = buildCrpPageDesc(lrpRows);
        if (stage) {
          var hSlot = stage.querySelector('[data-widget-slot="page_heading"]');
          var dSlot = stage.querySelector('[data-widget-slot="page_desc"]');
          var rSlot = stage.querySelector('[data-widget-slot="crp_rating_lines"]');
          var cSlot = stage.querySelector('[data-widget-slot="crp_countries"]');
          if (rSlot && cSlot) {
            if (hSlot) hSlot.textContent = crpHeading;
            if (dSlot) dSlot.textContent = crpDesc;
            rSlot.innerHTML = buildCrpRatingLines(lrpRows);
            cSlot.innerHTML = buildCrpCountriesTable(ctryRows);
          } else {
            stage.innerHTML = '<div style="background:#fff; padding:0;">' +
              '<h3 class="kpmg-page-title kpmg-page-title--center" data-widget-slot="page_heading">' + crpHeading + '</h3>' +
              '<p class="kpmg-page-desc" data-widget-slot="page_desc">' + crpDesc + '</p>' +
              '<div class="kpmg-dual-grid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(min(100%, 460px), 1fr)); gap:40px 30px; align-items:start;">' +
                '<div data-widget-slot="crp_rating_lines" style="padding:6px 0;">' + buildCrpRatingLines(lrpRows) + '</div>' +
                '<div data-widget-slot="crp_countries" style="padding:6px 0;">' + buildCrpCountriesTable(ctryRows) + '</div>' +
              '</div></div>';
          }
        }
        updateDynamicSchema(lrpRows, ctryRows);
      }).catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] CRP Full sync skipped:", err.message);
      });
      return;
    }

    if (templateId === "ov_full_grid") {
      var u1 = "${cleanApiBase}/WACC_Values";
      var u2 = "${cleanApiBase}/Multiples_Values";
      var u3 = "${cleanApiBase}/MRP_BZ";
      var u4 = "${cleanApiBase}/LRP_AverageLRPs";
      Promise.all([
        fetch(u1).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u2).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u3).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }),
        fetch(u4).then(function(r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      ]).then(function(resArr) {
        var waccRows = resArr[0], multRows = resArr[1], mrpRows = resArr[2], crpRows = resArr[3];
        var ovDateStr = fmtDateStr(getLatestIsoDate(waccRows, "Date_Data"));
        var ovHeading = lang === "DE" ? ("Kapitalmarktdaten zum " + ovDateStr) : ("Capital market data as at " + ovDateStr);
        if (stage) {
          var hSlot = stage.querySelector('[data-widget-slot="page_heading"]');
          var waccSlot = stage.querySelector('[data-widget-slot="ov_wacc"]');
          var multSlot = stage.querySelector('[data-widget-slot="ov_multiples"]');
          var mrpSlot = stage.querySelector('[data-widget-slot="ov_mrp"]');
          var crpSlot = stage.querySelector('[data-widget-slot="ov_crp"]');
          if (waccSlot && multSlot && mrpSlot && crpSlot) {
            if (hSlot) hSlot.textContent = ovHeading;
            waccSlot.innerHTML = buildOvWaccHoriz(waccRows, true);
            multSlot.innerHTML = buildOvMultiplesHoriz(multRows, true);
            mrpSlot.innerHTML = buildMrp3Line(mrpRows, true, true);
            crpSlot.innerHTML = buildOvCrpBars(crpRows, true);
          } else {
            stage.innerHTML = '<div style="background:#fff; padding:0;">' +
              '<h3 class="kpmg-page-title kpmg-page-title--center" data-widget-slot="page_heading">' + ovHeading + '</h3>' +
              '<div class="overview-dashboard-grid">' +
                '<div class="overview-chart-card" data-widget-slot="ov_wacc">' + buildOvWaccHoriz(waccRows, true) + '</div>' +
                '<div class="overview-chart-card" data-widget-slot="ov_multiples">' + buildOvMultiplesHoriz(multRows, true) + '</div>' +
                '<div class="overview-chart-card" data-widget-slot="ov_mrp">' + buildMrp3Line(mrpRows, true, true) + '</div>' +
                '<div class="overview-chart-card" data-widget-slot="ov_crp">' + buildOvCrpBars(crpRows, true) + '</div>' +
              '</div></div>';
          }
        }
        updateDynamicSchema(waccRows);
      }).catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] Overview Grid sync skipped:", err.message);
      });
      return;
    }

    fetch(apiUrl)
      .then(function(res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function(liveRows) {
        if (!Array.isArray(liveRows) || liveRows.length === 0) {
          throw new Error("No data returned from API");
        }
        var html = renderDynamic(liveRows);
        if (html && stage) {
          stage.innerHTML = html;
        }
        updateDynamicSchema(liveRows);
      })
      .catch(function(err) {
        console.warn("[KPMG Atlas Live Widget] Live sync skipped:", err.message);
      });
  }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", syncLiveApi);
    } else {
      syncLiveApi();
    }
  })();
  <\/script>
</div>

<!-- Schema.org JSON-LD (Search Crawler & AI Indexing) -->
<script type="application/ld+json" id="schema_${uid}">
${jsonLdContent}
<\/script>
`;

  return snippet;
}
