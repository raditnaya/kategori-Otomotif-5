"use strict";
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const rupiah = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");
const fmtJt = (n) => (n >= 1000 ? (n / 1000).toFixed(2).replace(".", ",") + " miliar" : Math.round(n) + " juta");

// Navbar
const burger = $(".burger"),
  menu = $(".menu");
if (burger) {
  burger.addEventListener("click", () => {
    const o = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
  });
  $$(".menu a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));
}

// Reveal on scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.15 },
);
$$(".rv").forEach((el) => io.observe(el));

// Stats counter
const cio = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const el = e.target,
        end = +el.dataset.count,
        t0 = performance.now(),
        dur = 1600;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("id-ID") + (p === 1 ? el.dataset.suffix || "" : "");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }),
  { threshold: 0.6 },
);
$$("[data-count]").forEach((el) => cio.observe(el));

// Gallery filter + lightbox
const tabs = $$(".tab");
tabs.forEach((t) =>
  t.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.toggle("on", x === t));
    $$(".proj[data-cat]").forEach((c) => c.classList.toggle("hide", t.dataset.f !== "all" && c.dataset.cat !== t.dataset.f));
  }),
);
const lb = $(".lb");
if (lb) {
  const box = $(".lb-content", lb);
  const open = (card) => {
    box.innerHTML = "";
    const c = card.cloneNode(true);
    $$(".btn", c).forEach((b) => b.remove());
    c.classList.remove("hide", "card", "proj");
    box.appendChild(c);
    lb.classList.add("open");
    $(".lb-close", lb).focus();
  };
  const close = () => lb.classList.remove("open");
  $$(".proj[data-cat]").forEach((card) => {
    $$(".ba .pic,.btn", card).forEach((el) => el.addEventListener("click", () => open(card)));
  });
  $(".lb-close", lb).addEventListener("click", close);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });
}

// Cost estimator
const form = $("#est");
if (form) {
  const veh = { sedan: 1, hatch: 0.9, suv: 1.2, sport: 1.6 };
  const cat = { mesin: [15, 45, "1-2 minggu"], velg: [10, 35, "3-5 hari"], body: [25, 80, "2-4 minggu"], interior: [20, 70, "1-3 minggu"], wrap: [12, 40, "4-7 hari"] };
  const lvl = { s1: [0.7, 1, 1], s2: [1.1, 1.8, 1.5], full: [2, 3.6, 2.4] };
  const names = { sedan: "Sedan", hatch: "Hatchback", suv: "SUV", sport: "Sports Car", s1: "Stage 1", s2: "Stage 2", full: "Full Custom Build", mesin: "Mesin", velg: "Velg & Kaki-kaki", body: "Bodykit", interior: "Interior", wrap: "Wrap" };
  const out = $("#est-out"),
    sel = $("#est-sel"),
    time = $("#est-time"),
    price = $("#est-price"),
    send = $("#est-send"),
    msg = $("#est-msg");
  let last = null;
  const calc = () => {
    const v = form.vehicle.value,
      l = form.level.value,
      cs = $$("input[name=cat]:checked", form).map((i) => i.value);
    if (!v || !l || !cs.length) {
      last = null;
      price.textContent = "Pilih semua langkah";
      sel.innerHTML = "";
      time.textContent = "-";
      send.disabled = true;
      return;
    }
    let mn = 0,
      mx = 0,
      wk = 0;
    cs.forEach((c) => {
      mn += cat[c][0];
      mx += cat[c][1];
      wk += parseInt(cat[c][2]);
    });
    mn *= veh[v] * lvl[l][0];
    mx *= veh[v] * lvl[l][1];
    const days = Math.round((cs.length > 1 ? cs.length * 4 : 5) * lvl[l][2]);
    last = { v, l, cs, mn, mx, days };
    price.textContent = fmtJt(mn) + " - " + fmtJt(mx);
    sel.innerHTML = [names[v], names[l], ...cs.map((c) => names[c])].map((x) => "<li>" + x + "</li>").join("");
    time.textContent = "\u00b1 " + days + " hari kerja";
    send.disabled = false;
    msg.hidden = true;
  };
  const presets = {
    street: { n: "Street Performance Package", cat: ["mesin"], level: "s1" },
    track: { n: "Track / Aero Package", cat: ["velg", "body"], level: "s2" },
    luxury: { n: "Luxury Interior & Audio Soundstage", cat: ["interior"], level: "s2" },
    aero: { n: "Aesthetics & Protection", cat: ["wrap"], level: "s1" },
  };
  const pkgSel = presets[new URLSearchParams(location.search).get("paket")];
  if (pkgSel) {
    form.vehicle.value = "sedan";
    form.level.value = pkgSel.level;
    $$("input[name=cat]", form).forEach((i) => (i.checked = pkgSel.cat.includes(i.value)));
    const pm = $("#est-pkg");
    pm.hidden = false;
    pm.textContent = 'Paket "' + pkgSel.n + '" sudah terisi. Jenis kendaraan diset Sedan, silakan ubah sesuai mobil Anda.';
  }
  form.addEventListener("change", calc);
  calc();
  send.addEventListener("click", () => {
    if (!last) return;
    try {
      sessionStorage.setItem("estimasi", JSON.stringify({ ...last, names: [names[last.v], names[last.l], ...last.cs.map((c) => names[c])] }));
    } catch (e) {}
    msg.hidden = false;
    msg.textContent = "Estimasi disimpan. Mengarahkan ke form konsultasi...";
    setTimeout(() => (location.href = "kontak.html"), 900);
  });
}

// Contact form
const cf = $("#consult");
if (cf) {
  const d = $("#tgl");
  if (d) {
    const t = new Date();
    t.setDate(t.getDate() + 1);
    d.min = t.toISOString().split("T")[0];
  }
  try {
    const e = JSON.parse(sessionStorage.getItem("estimasi") || "null");
    if (e) {
      $("#visi").value = "Estimasi dari simulator: " + e.names.join(", ") + ". Kisaran " + fmtJt(e.mn) + " - " + fmtJt(e.mx) + ".";
    }
  } catch (x) {}
  const rules = {
    nama: (v) => v.trim().length >= 3 || "Isi nama minimal 3 karakter.",
    email: (v) => /^\S+@\S+\.\S+$/.test(v) || "Format email belum benar.",
    wa: (v) => /^[0-9+\s-]{9,15}$/.test(v) || "Isi nomor WhatsApp 9-15 digit.",
    merek: (v) => v.trim() !== "" || "Isi merek mobil.",
    model: (v) => v.trim() !== "" || "Isi model mobil.",
    tahun: (v) => (+v >= 1980 && +v <= new Date().getFullYear() + 1) || "Isi tahun antara 1980 dan sekarang.",
    budget: (v) => v !== "" || "Pilih rentang anggaran.",
    visi: (v) => v.trim().length >= 15 || "Ceritakan visi minimal 15 karakter.",
    tgl: (v) => v !== "" || "Pilih tanggal konsultasi.",
  };
  cf.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    Object.entries(rules).forEach(([k, fn]) => {
      const el = cf.elements[k],
        r = fn(el.value),
        er = $("[data-err=" + k + "]");
      er.textContent = r === true ? "" : r;
      if (r !== true) ok = false;
    });
    const m = $("#cf-msg");
    if (ok) {
      m.hidden = false;
      m.textContent = "Terima kasih, " + cf.nama.value.trim() + ". Tim kami akan menghubungi Anda via WhatsApp dalam 1x24 jam.";
      cf.reset();
      sessionStorage.removeItem("estimasi");
    } else {
      m.hidden = true;
      const f = $(".err:not(:empty)", cf);
      if (f) f.previousElementSibling.focus();
    }
  });
}

// FAQ accordion
$$(".acc button").forEach((b) =>
  b.addEventListener("click", () => {
    const o = b.getAttribute("aria-expanded") === "true";
    $$(".acc button").forEach((x) => x.setAttribute("aria-expanded", "false"));
    b.setAttribute("aria-expanded", String(!o));
  }),
);

// Foto: coba cadangan (data-fb), jika tetap gagal tampilkan latar gradien + nama mobil
const fixImg = (i) => {
  if (i.dataset.fb && !i.dataset.tried) {
    i.dataset.tried = "1";
    i.src = i.dataset.fb;
  } else i.remove();
};
$$(".pic img").forEach((i) => {
  i.addEventListener("error", () => fixImg(i));
  if (i.complete && !i.naturalWidth) fixImg(i);
});
