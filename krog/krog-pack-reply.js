/* krog-pack-reply.js · unsigned static hook · t236u
 * After a guest comment is saved on this device, ask RDRAGON.reply (answers pack first)
 * and store the pack answer next to it in the same local comment list. No network listener,
 * no Neo probe, no signing. */
(function () {
  var LS = "assm.public.comments.v1";
  function load() { try { return JSON.parse(localStorage.getItem(LS) || "[]"); } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(LS, JSON.stringify(a)); } catch (e) {} }
  function isQ(s) {
    s = String(s || "").trim();
    if (!s) return false;
    if (/\?$/.test(s)) return true;
    return /^(what|who|how|why|when|where|can|is|are|do|does|did|tell|explain)\b/i.test(s);
  }
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest("[data-a=comment]");
    if (!t) return;
    var postId = t.getAttribute("data-post");
    var R = window.RDRAGON;
    if (!R || typeof R.reply !== "function") return;
    setTimeout(function () {
      var all = load();
      var last = null;
      for (var i = all.length - 1; i >= 0; i--) {
        if (all[i] && all[i].post === postId && all[i].author_kind === "user") { last = all[i]; break; }
      }
      if (!last || !isQ(last.text)) return;
      if (all.some(function (e) { return e && e.reply_to === last.id; })) return;
      Promise.resolve(R.reply(last.text)).then(function (r) {
        if (!r || !r.text || r.placeholder) return;
        var ev2 = {
          id: "krog-pack-" + Date.now().toString(36),
          t: "comment",
          kind: "bot-reply",
          text: r.text,
          by: "@rdragon",
          ts: new Date().toISOString(),
          parent: last.id,
          post: postId,
          reply_to: last.id,
          author_kind: "bot",
          badge: "RDRAGON · bot · unsigned",
          signed: false,
          deviceOnly: true,
          src: "card:pack-t236u",
          tier: r.tier || "answers-pack"
        };
        var next = load();
        if (next.some(function (e) { return e && e.reply_to === last.id; })) return;
        try {
          if (window.KROG_POST && window.KROG_POST.adaptAndStamp) {
            if (last && !last.rstamp) last = window.KROG_POST.adaptAndStamp(last, { writer: "@krog@" + ((location.hostname || "").replace(/^www\./, "") || "site") });
            ev2 = window.KROG_POST.adaptAndStamp(ev2, { parent: last });
          } else {
            if (window.RSTAMP_VERIFY && window.RSTAMP && last && last.rstamp) ev2.parent_stamp = last.rstamp.hash;
            if (window.RSTAMP_VERIFY && window.RSTAMP_VERIFY.stampNew && window.RSTAMP) {
              var writer = "@rdragon@" + ((location.hostname || "").replace(/^www\./, "") || "site");
              var chain = [];
              try { chain = JSON.parse(localStorage.getItem("rstamp.chain." + writer) || "[]"); } catch (e2) { chain = []; }
              ev2.seat = (location.hostname || "").replace(/^www\./, "") || "site";
              var stamped = window.RSTAMP_VERIFY.stampNew(ev2, writer, "rp1", chain);
              ev2 = stamped.item;
              try { localStorage.setItem("rstamp.chain." + writer, JSON.stringify(stamped.chain)); } catch (e3) {}
            }
          }
        } catch (e4) {}
        next.push(ev2);
        save(next);
        var tab = document.querySelector(".csp-tabs [data-a=tab].on");
        if (tab) tab.click();
      }).catch(function () {});
    }, 0);
  }, false);
})();
