/* ==========================================================================
   HARAZ · app.js — التوجيه، الحفظ المحلي، والنماذج
   ========================================================================== */
(() => {
  "use strict";

  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const AR_DIGITS = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  const ar = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

  /* ------------------------------------------------------------------ *
   *  التخزين المحلي
   * ------------------------------------------------------------------ */
  const K_REQ = "haraz.requests.v2";
  const K_LAW = "haraz.lawyers.v2";

  const store = {
    read(key) {
      try {
        const raw = localStorage.getItem(key);
        const val = raw ? JSON.parse(raw) : [];
        return Array.isArray(val) ? val : [];
      } catch { return []; }
    },
    write(key, val) {
      try { localStorage.setItem(key, JSON.stringify(val)); return true; }
      catch { return false; }
    }
  };

  // ترحيل بيانات النسخة التجريبية القديمة إن وُجدت
  (function migrate() {
    try {
      const oldReq = localStorage.getItem("haraz_requests");
      const oldLaw = localStorage.getItem("haraz_lawyers");
      if (oldReq && !localStorage.getItem(K_REQ)) {
        const arr = JSON.parse(oldReq) || [];
        store.write(K_REQ, arr.map((r, i) => ({
          id: "HRZ-OLD-" + (i + 1), topic: r.topic || "غير محدد", title: r.title || "طلب قديم",
          details: r.details || "", name: "", contact: "", createdAt: r.date || new Date().toISOString()
        })));
      }
      if (oldLaw && !localStorage.getItem(K_LAW)) {
        const arr = JSON.parse(oldLaw) || [];
        store.write(K_LAW, arr.map((l, i) => ({
          id: "LAW-OLD-" + (i + 1), name: l.name || "", specialty: l.specialty || "",
          city: l.city || "", bar: l.bar || "", phone: l.phone || "", bio: "",
          createdAt: new Date().toISOString()
        })));
      }
    } catch { /* تجاهل */ }
  })();

  const fmtDate = (iso) => {
    const d = new Date(iso);
    if (isNaN(d)) return "—";
    try {
      return d.toLocaleString("ar-EG", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch { return d.toISOString().slice(0, 16); }
  };

  /* ------------------------------------------------------------------ *
   *  بيانات المكتبة
   * ------------------------------------------------------------------ */
  const LIBRARY = [
    {
      slug: "before-signing-a-contract",
      tag: "العقود",
      title: "قبل أن توقّع أي عقد",
      summary: "سبع دقائق من القراءة قبل التوقيع توفّر عليك سنوات من الخلاف. هذه الخطوات التي لا يجوز تجاوزها.",
      updated: "قيد المراجعة القانونية",
      intro: "العقد ليس ورقة شكلية؛ هو ما سيُحتكم إليه إذا اختلفتم. أكثر المشكلات التي تصل إلى المحاكم تبدأ من بند لم يقرأه أحد، أو من نسخة لم يحتفظ بها أحد.",
      steps: [
        "اقرأ العقد كاملاً قبل التوقيع، بما في ذلك الملاحق والبنود المكتوبة بخط صغير في آخره.",
        "تحقّق من المدة، والمقابل المالي، وطريقة السداد، وموعد كل التزام بدقة.",
        "ابحث عن بنود الإنهاء والشرط الجزائي وآلية حل الخلاف: هل هي المحكمة أم التحكيم؟",
        "لا توقّع على أي مستند فارغ أو ناقص، ولا على نسخة غير مطابقة لما قرأته.",
        "اطلب نسخة موقعة من الطرفين تحتفظ بها، ورقياً أو إلكترونياً.",
        "احتفظ بكل ما يثبت التنفيذ: إيصالات السداد، المراسلات، وإشعارات الاستلام."
      ],
      closing: "إذا كان العقد يتعلق بمال أو عقار أو عمل طويل الأجل، فمراجعته من محامٍ قبل التوقيع أرخص بكثير من التقاضي بعده."
    },
    {
      slug: "police-report",
      tag: "جنائي",
      title: "إذا حُرّر محضر في قسم الشرطة",
      summary: "ما تقوله في المحضر يبقى مكتوباً. اعرف ما يجب أن تتحقق منه قبل أن توقّع على أقوالك.",
      updated: "قيد المراجعة القانونية",
      intro: "التحقيق الأولي يضع الأساس لما يأتي بعده. قراءة المحضر قبل التوقيع حق لك، والتحقق من الأقوال المنسوبة إليك ليس تعطيلاً للإجراء بل حماية لموقفك.",
      steps: [
        "اطلب قراءة المحضر بالكامل قبل التوقيع، وتأكد أن ما كُتب يطابق ما قلته فعلاً.",
        "لا تُقرّ بواقعة لم تحدث، ولا توقّع على بياض أو على مستند لم تقرأه.",
        "سجّل رقم المحضر وتاريخه والمأمورية أو القسم الذي حُرّر فيه.",
        "احتفظ بأسماء الشهود وبياناتهم إن وُجدوا، وبأي مستند يثبت روايتك.",
        "استشر محامياً قبل الإدلاء بأقوال مفصّلة في التحقيق، خصوصاً إذا كان الاتهام جناية."
      ],
      closing: "لا تحاول تعديل الحقيقة لصالحك؛ الهدف أن يكون ما هو مكتوب صحيحاً ومطابقاً لروايتك."
    },
    {
      slug: "end-of-employment",
      tag: "قانون العمل",
      title: "عند إنهاء عقد العمل",
      summary: "المستحقات والمدة والمستندات: ما تحتاج ترتيبه قبل أن تنتهي علاقتك بصاحب العمل.",
      updated: "قيد المراجعة القانونية",
      intro: "إنهاء علاقة العمل له إجراءات ومستحقات لا تسقط بمجرد أن يتوقف العمل. الترتيب المسبق يحفظ حقوقك ويقلل فرص الخلاف.",
      steps: [
        "راجع عقد العمل أولاً: مدة الإخطار، وشروط الإنهاء، وأي اتفاق خاص موقع بينكما.",
        "اطلب تسوية مكتوبة للمستحقات: الأجر المتبقي، بدل الإجازة، ومكافأة نهاية الخدمة إن كانت مستحقة.",
        "اطلب شهادة خبرة موثّقة تذكر مدة العمل وطبيعة الوظيفة.",
        "احتفظ بنسخة من كل مراسلة متعلقة بالإنهاء، ومن كشوف الأجور السابقة.",
        "إن لم تُسوَّ المستحقات، فالمسار يبدأ عادةً بتظلم أمام الجهة الإدارية المختصة ثم القضاء، وكلاهما له مواعيد لا تُترك للمماطلة."
      ],
      closing: "المواعيد القانونية في منازعات العمل قصيرة نسبياً؛ التأخر في السؤال قد يُفقدك حقاً لا خلاف عليه في الأصل."
    },
    {
      slug: "rental-disputes",
      tag: "العقارات",
      title: "الإيجار: ما يجب أن يكون مكتوباً",
      summary: "من الإيصال إلى بند الزيادة السنوية: التفاصيل التي تحمي المستأجر والمالك معاً.",
      updated: "قيد المراجعة القانونية",
      intro: "معظم خلافات الإيجار ليست خلافاً على القانون بل على ما تم الاتفاق عليه شفهياً ولم يُكتب. الكتابة تحمي الطرفين على حد سواء.",
      steps: [
        "تأكد أن العقد يذكر وصفاً واضحاً للعين المؤجرة، والمدة، والقيمة، ومواعيد السداد.",
        "اتفق كتابةً على من يتحمل الصيانة والمرافق وأي رسوم إضافية.",
        "أي تعديل على القيمة أو المدة يجب أن يكون بتعديل مكتوب وموقع، لا باتفاق شفهي.",
        "احتفظ بإيصال عن كل دفعة، موضحاً فيه الشهر أو الفترة التي يغطيها.",
        "قبل تسليم الوحدة أو استلامها، حرّر محضر حالة موثقاً بالصور والتاريخ."
      ],
      closing: "إذا كان العقد قديماً وتغيّرت ظروفه، فمراجعة بنوده مع محامٍ تحدد بدقة ما هو مستحق وما هو متجاوز."
    },
    {
      slug: "family-matters",
      tag: "أحوال شخصية",
      title: "مسائل الأسرة: البداية الصحيحة",
      summary: "الطلاق والنفقة والحضانة مسائل شديدة الحساسية. الترتيب الصحيح للمستندات يوفّر وقتاً وألماً.",
      updated: "قيد المراجعة القانونية",
      intro: "في مسائل الأسرة، التفاصيل الشخصية والمالية مترابطة، والخطأ في الترتيب قد يطيل الإجراء شهوراً. الاستشارة المتخصصة هنا ليست رفاهية.",
      steps: [
        "اجمع المستندات الأساسية: وثيقة الزواج، شهادات الميلاد، وإثباتات الدخل.",
        "اكتب تسلسلاً زمنياً هادئاً للوقائع المهمة وتواريخها.",
        "اعرف الفرق بين الإجراءات التي تتم بالاتفاق وتلك التي تحتاج حكماً قضائياً.",
        "لا توقّع على تنازلات أو تسويات قبل أن تفهم أثرها القانوني على المدى الطويل.",
        "استشر محامياً متخصصاً في الأحوال الشخصية قبل بدء أي إجراء."
      ],
      closing: "لا تُنشر تفاصيل هذه المسائل في طلب استشارة عام. اكتب الإطار فقط، واحتفظ بالتفاصيل للجلسة مع المحامي."
    },
    {
      slug: "inheritance",
      tag: "الميراث",
      title: "الميراث: من الوفاة إلى التقسيم",
      summary: "إعلام الوراثة وحصر التركة: ما الذي يُطلب، وبأي ترتيب، ومن يحق له الاعتراض.",
      updated: "قيد المراجعة القانونية",
      intro: "تقسيم الميراث ليس اتفاقاً عائلياً فحسب؛ له إجراءات موثقة تحدد الأنصبة وتمنع النزاع لاحقاً. كل خطوة تعتمد على التي قبلها.",
      steps: [
        "استخرج شهادة الوفاة أولاً؛ فهي منطلق كل إجراء لاحق.",
        "استخرج إعلام الوراثة من الجهة المختصة لتحديد الورثة وأنصبتهم رسمياً.",
        "احصر التركة: العقارات، الحسابات البنكية، الأسهم، وأي حقوق مالية أخرى.",
        "لا توزّع أو تتصرف في أي أصل قبل استكمال الإجراءات الرسمية.",
        "إن ظهر نزاع بين الورثة، فالطريق يبدأ من محاولة التسوية الموثقة ثم القضاء."
      ],
      closing: "الأنصبة تتحدد بقانون الميراث المطبق وبنسب كل وارث؛ لا تعتمد على تقدير شخصي أو على ما هو متعارف عليه في العائلة."
    }
  ];

  const articleBySlug = (slug) => LIBRARY.find((a) => a.slug === slug);

  /* ------------------------------------------------------------------ *
   *  واجهة: توست
   * ------------------------------------------------------------------ */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  /* ------------------------------------------------------------------ *
   *  التوجيه
   * ------------------------------------------------------------------ */
  const VIEWS = {
    home: "view-home",
    consult: "view-consult",
    receipt: "view-receipt",
    "lawyer-register": "view-lawyer-register",
    account: "view-account",
    article: "view-article"
  };

  function showView(name) {
    Object.entries(VIEWS).forEach(([key, id]) => {
      const el = document.getElementById(id);
      if (el) el.hidden = key !== name;
    });
    const active = document.getElementById(VIEWS[name]);
    if (active) {
      active.style.animation = "none";
      void active.offsetWidth;
      active.style.animation = "";
    }
    updateTabbar(name);
  }

  function updateTabbar(name) {
    const map = { home: "home", consult: "consult", receipt: "consult", "lawyer-register": "account", account: "account", article: "library" };
    const want = map[name] || "home";
    $$(".tabbar a").forEach((a) => a.classList.toggle("active", a.dataset.tab === want));
  }

  function route() {
    const raw = location.hash || "#/";
    const hash = raw.replace(/^#/, "");

    // مرساة داخل الصفحة الرئيسية
    if (!hash.startsWith("/")) {
      showView("home");
      if (hash) {
        const target = document.getElementById(hash);
        if (target) {
          requestAnimationFrame(() => target.scrollIntoView({ behavior: "smooth", block: "start" }));
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
      return;
    }

    const [, path, param] = hash.match(/^\/([^/]*)\/?([^/]*)/) || [];
    window.scrollTo({ top: 0 });

    if (path === "consult") {
      showView("consult");
      preselectTopic();
      setTimeout(() => $("#cTopic")?.focus({ preventScroll: true }), 120);
      return;
    }
    if (path === "receipt") { showView("receipt"); return; }
    if (path === "lawyer-register") { showView("lawyer-register"); return; }
    if (path === "account") { showView("account"); renderAccount(); return; }
    if (path === "library" && param) { renderArticle(param); showView("article"); return; }
    if (path === "legal") { renderLegal(); showView("article"); return; }
    if (path === "library") { showView("home"); document.getElementById("library")?.scrollIntoView({ behavior: "smooth" }); return; }

    showView("home");
  }

  window.addEventListener("hashchange", route);

  /* ------------------------------------------------------------------ *
   *  المكتبة: العرض
   * ------------------------------------------------------------------ */
  function renderLibrary() {
    const grid = $("#libGrid");
    if (!grid) return;
    grid.innerHTML = LIBRARY.map((a, i) => `
      <a class="lib-card reveal" data-delay="${i % 3}" href="#/library/${a.slug}">
        <span class="lib-tag">${esc(a.tag)}</span>
        <h3>${esc(a.title)}</h3>
        <p>${esc(a.summary)}</p>
        <span class="lib-meta"><span>${esc(a.updated)}</span><em>اقرأ <svg width="14" height="14" aria-hidden="true"><use href="#i-arrow"/></svg></em></span>
      </a>`).join("");
    observeReveals();
  }

  function renderArticle(slug) {
    const body = $("#articleBody");
    if (!body) return;
    const a = articleBySlug(slug);
    if (!a) {
      body.innerHTML = `<div class="article-head"><h1>لم نجد هذا الموضوع</h1>
        <p>قد يكون الرابط قديماً أو تغيّر الموضوع.</p></div>
        <div class="article-actions"><a class="btn btn-gold" href="#/library">العودة إلى المكتبة</a></div>`;
      return;
    }
    body.innerHTML = `
      <header class="article-head">
        <span class="lib-tag">${esc(a.tag)}</span>
        <h1>${esc(a.title)}</h1>
        <p>${esc(a.summary)}</p>
      </header>
      <div class="article-body">
        <p>${esc(a.intro)}</p>
        <h2>ما الذي تفعله</h2>
        <ol>${a.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <p>${esc(a.closing)}</p>
        <div class="article-note">
          <strong>ملاحظة:</strong> هذا المحتوى للتوعية العامة، ولا يُعد استشارة قانونية.
          القوانين والإجراءات تتغير، ولكل واقعة تفاصيلها؛ راجع محامياً قبل اتخاذ أي خطوة ملزمة.
          حالة النص: ${esc(a.updated)}.
        </div>
        <div class="article-actions">
          <a class="btn btn-gold" href="#/consult">اطلب استشارة عن حالتك <svg width="18" height="18" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          <a class="btn btn-ghost" href="#/library">موضوع آخر</a>
        </div>
      </div>`;
  }

  function renderLegal() {
    const body = $("#articleBody");
    if (!body) return;
    body.innerHTML = `
      <header class="article-head">
        <span class="lib-tag">معلومات</span>
        <h1>سياسة الاستخدام والخصوصية</h1>
        <p>كيف تتعامل هذه النسخة من حراز مع بياناتك، وما الذي لا تفعله.</p>
      </header>
      <div class="article-body">
        <h2>بياناتك</h2>
        <p>لا يوجد في هذه النسخة خادم يستقبل بياناتك. كل ما تكتبه في نماذج الاستشارة أو تسجيل المحامين يُحفظ داخل متصفح جهازك فقط، ويظل متاحاً لك ما لم تمسحه بنفسك أو تمسح بيانات المتصفح.</p>
        <h2>ما لا تفعله المنصة</h2>
        <p>لا تُرسل الطلبات إلى محامين تلقائياً، ولا تنشئ حساباً موثقاً، ولا ترفع مستندات، ولا تحتفظ بنسخة من بياناتك على أي خدمة خارجية.</p>
        <h2>المحتوى القانوني</h2>
        <p>الموضوعات المنشورة للتوعية العامة فقط، وهي قيد المراجعة القانونية. لا تُعد بديلاً عن استشارة محامٍ يراجع وقائعك ومستنداتك، ولا تصلح أساساً لاتخاذ قرار ملزم بمفردها.</p>
        <h2>التثبيت والعمل دون اتصال</h2>
        <p>يمكن تثبيت الموقع كتطبيق، وعندها تُخزَّن صفحاته الأساسية على جهازك ليعمل دون إنترنت. يمكنك إلغاء التثبيت أو مسح البيانات من إعدادات المتصفح في أي وقت.</p>
        <div class="article-note"><strong>نسخة تجريبية:</strong> هذه سياسة مبدئية لنسخة الواجهة. قبل الإطلاق الرسمي تُستكمل سياسة خصوصية وشروط استخدام قانونية، ويُراجع المحتوى القانوني بالكامل.</div>
      </div>`;
  }

  /* ------------------------------------------------------------------ *
   *  نموذج الاستشارة
   * ------------------------------------------------------------------ */
  let pendingTopic = "";

  function preselectTopic() {
    if (!pendingTopic) return;
    const sel = $("#cTopic");
    if (sel) sel.value = pendingTopic;
    pendingTopic = "";
  }

  function makeRef() {
    const d = new Date();
    const y = String(d.getFullYear()).slice(2);
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `HRZ-${y}${m}${day}-${rnd}`;
  }

  function markInvalid(field, on) {
    field.closest(".field")?.classList.toggle("invalid", on);
  }

  function initConsultForm() {
    const form = $("#consultForm");
    if (!form) return;

    const title = $("#cTitle"), details = $("#cDetails");
    const bindCount = (input, out) => {
      if (!input || !out) return;
      const upd = () => { out.textContent = ar(input.value.length); };
      input.addEventListener("input", upd);
      upd();
    };
    bindCount(title, $("#cTitleCount"));
    bindCount(details, $("#cDetailsCount"));

    form.addEventListener("input", (e) => {
      if (e.target.matches("input,textarea,select")) markInvalid(e.target, false);
    });

    form.addEventListener("reset", () => {
      setTimeout(() => {
        $$(".field.invalid", form).forEach((f) => f.classList.remove("invalid"));
        bindCount(title, $("#cTitleCount"));
        bindCount(details, $("#cDetailsCount"));
        preselectTopic();
      }, 0);
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      [["#cTopic"], ["#cTitle"], ["#cDetails"]].forEach(([sel]) => {
        const el = $(sel);
        if (!el) return;
        const bad = !String(el.value).trim();
        markInvalid(el, bad);
        if (bad) ok = false;
      });
      const consent = $("#cConsent");
      if (consent && !consent.checked) {
        ok = false;
        toast("يجب الإقرار قبل حفظ الطلب");
      }
      if (!ok) {
        if (!consent?.checked) consent?.focus();
        else $(form.querySelector(".field.invalid input, .field.invalid textarea, .field.invalid select"))?.focus();
        return;
      }

      const record = {
        id: makeRef(),
        topic: String(data.topic || "").trim(),
        title: String(data.title || "").trim(),
        details: String(data.details || "").trim(),
        name: String(data.name || "").trim(),
        contact: String(data.contact || "").trim(),
        createdAt: new Date().toISOString()
      };
      const list = store.read(K_REQ);
      list.unshift(record);
      if (!store.write(K_REQ, list)) { toast("تعذّر الحفظ على هذا المتصفح"); return; }

      form.reset();
      $$(".field.invalid", form).forEach((f) => f.classList.remove("invalid"));
      showReceipt(record);
      location.hash = "#/receipt";
    });
  }

  function showReceipt(record) {
    const ref = $("#receiptRef");
    if (ref) ref.textContent = record.id;
    const meta = $("#receiptMeta");
    if (meta) {
      meta.innerHTML = `
        <div><dt>التخصص</dt><dd>${esc(record.topic)}</dd></div>
        <div><dt>العنوان</dt><dd>${esc(record.title)}</dd></div>
        <div><dt>تاريخ الحفظ</dt><dd>${esc(fmtDate(record.createdAt))}</dd></div>
        <div><dt>الحالة</dt><dd>محفوظ على هذا الجهاز</dd></div>`;
    }
    lastReceiptId = record.id;
  }
  let lastReceiptId = "";

  function initReceiptActions() {
    const copy = $("#copyRef");
    if (!copy) return;
    copy.addEventListener("click", async () => {
      const text = $("#receiptRef")?.textContent?.trim() || lastReceiptId;
      if (!text) return;
      try {
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); }
        else {
          const ta = document.createElement("textarea");
          ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
        }
        toast("تم نسخ الرقم المرجعي");
      } catch { toast("تعذّر النسخ، يمكنك تحديد الرقم يدوياً"); }
    });
  }

  /* ------------------------------------------------------------------ *
   *  نموذج تسجيل المحامين
   * ------------------------------------------------------------------ */
  function initLawyerForm() {
    const form = $("#lawyerForm");
    if (!form) return;
    form.addEventListener("input", (e) => {
      if (e.target.matches("input,textarea,select")) markInvalid(e.target, false);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      let ok = true;
      ["#lName", "#lSpecialty", "#lCity", "#lPhone"].forEach((sel) => {
        const el = $(sel);
        if (!el) return;
        const bad = !String(el.value).trim();
        markInvalid(el, bad);
        if (bad) ok = false;
      });
      if (!ok) {
        form.querySelector(".field.invalid input, .field.invalid select")?.focus();
        toast("أكمل الحقول المطلوبة");
        return;
      }
      const list = store.read(K_LAW);
      list.unshift({
        id: "LAW-" + Date.now().toString(36).toUpperCase().slice(-5),
        name: String(data.name || "").trim(),
        specialty: String(data.specialty || "").trim(),
        city: String(data.city || "").trim(),
        bar: String(data.bar || "").trim(),
        phone: String(data.phone || "").trim(),
        bio: String(data.bio || "").trim(),
        createdAt: new Date().toISOString()
      });
      if (!store.write(K_LAW, list)) { toast("تعذّر الحفظ على هذا المتصفح"); return; }
      form.reset();
      toast("تم حفظ طلب التسجيل على هذا الجهاز");
      location.hash = "#/account";
    });
  }

  /* ------------------------------------------------------------------ *
   *  حسابي
   * ------------------------------------------------------------------ */
  function renderAccount() {
    const reqs = store.read(K_REQ);
    const laws = store.read(K_LAW);

    const s1 = $("#statRequests"), s2 = $("#statLawyers"), s3 = $("#statStorage");
    if (s1) s1.textContent = ar(reqs.length);
    if (s2) s2.textContent = ar(laws.length);
    if (s3) {
      let bytes = 0;
      try { bytes = new Blob([JSON.stringify(reqs) + JSON.stringify(laws)]).size; } catch { bytes = 0; }
      s3.textContent = bytes > 1024 ? `${ar((bytes / 1024).toFixed(1))} ك.ب` : `${ar(bytes)} بايت`;
    }

    const rl = $("#requestsList");
    if (rl) {
      rl.innerHTML = reqs.length ? reqs.map((r) => `
        <article class="list-item">
          <div class="list-item-top">
            <div>
              <h3>${esc(r.title)}</h3>
              <div class="meta"><span><b>${esc(r.topic)}</b></span><span>${esc(r.id)}</span><span>${esc(fmtDate(r.createdAt))}</span></div>
            </div>
            <span class="chip-status">محفوظ محلياً</span>
          </div>
          <p>${esc(r.details)}</p>
          <div class="item-actions">
            <button class="text-btn" type="button" data-copy="${esc(r.id)}">نسخ الرقم المرجعي</button>
            <button class="text-btn danger" type="button" data-del="${esc(r.id)}">حذف</button>
          </div>
        </article>`).join("")
        : `<div class="list-empty">لا توجد طلبات محفوظة بعد.<br><a class="link-gold" href="#/consult">ابدأ طلب استشارة</a></div>`;
    }

    const ll = $("#lawyersList");
    if (ll) {
      ll.innerHTML = laws.length ? laws.map((l) => `
        <article class="list-item">
          <div class="list-item-top">
            <div>
              <h3>${esc(l.name || "بدون اسم")}</h3>
              <div class="meta"><span><b>${esc(l.specialty)}</b></span><span>${esc(l.city)}</span><span>${esc(l.id)}</span></div>
            </div>
            <span class="chip-status">طلب غير مُفعّل</span>
          </div>
          <p>${esc(l.bio || "لا توجد نبذة مهنية مضافة.")}</p>
          <div class="item-actions">
            <button class="text-btn danger" type="button" data-del-law="${esc(l.id)}">حذف</button>
          </div>
        </article>`).join("")
        : `<div class="list-empty">لا توجد طلبات تسجيل.<br><a class="link-gold" href="#/lawyer-register">سجّل كمحامٍ</a></div>`;
    }
  }

  function initAccountActions() {
    document.addEventListener("click", async (e) => {
      const copyBtn = e.target.closest("[data-copy]");
      if (copyBtn) {
        const val = copyBtn.dataset.copy;
        try {
          if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(val);
          else {
            const ta = document.createElement("textarea");
            ta.value = val; ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
          }
          toast("تم نسخ الرقم المرجعي");
        } catch { toast("تعذّر النسخ"); }
        return;
      }
      const delBtn = e.target.closest("[data-del]");
      if (delBtn) {
        const id = delBtn.dataset.del;
        if (!confirm("حذف هذا الطلب من هذا الجهاز؟")) return;
        store.write(K_REQ, store.read(K_REQ).filter((r) => r.id !== id));
        renderAccount();
        toast("تم حذف الطلب");
        return;
      }
      const delLaw = e.target.closest("[data-del-law]");
      if (delLaw) {
        const id = delLaw.dataset.delLaw;
        if (!confirm("حذف طلب التسجيل من هذا الجهاز؟")) return;
        store.write(K_LAW, store.read(K_LAW).filter((l) => l.id !== id));
        renderAccount();
        toast("تم حذف طلب التسجيل");
      }
    });

    $("#clearBtn")?.addEventListener("click", () => {
      if (!confirm("مسح كل بيانات التجربة من هذا الجهاز؟ لا يمكن التراجع.")) return;
      try {
        localStorage.removeItem(K_REQ);
        localStorage.removeItem(K_LAW);
      } catch { /* تجاهل */ }
      renderAccount();
      toast("تم مسح بيانات التجربة");
    });
  }

  /* ------------------------------------------------------------------ *
   *  PWA
   * ------------------------------------------------------------------ */
  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installPrompt = e;
    const btn = $("#installBtn");
    if (btn) btn.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    const btn = $("#installBtn");
    if (btn) btn.hidden = true;
    toast("تم تثبيت حراز على جهازك");
  });

  function initInstall() {
    $("#installBtn")?.addEventListener("click", async () => {
      if (!installPrompt) { toast("استخدم قائمة المتصفح: تثبيت التطبيق"); return; }
      installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") toast("جارٍ التثبيت");
      installPrompt = null;
      const btn = $("#installBtn");
      if (btn) btn.hidden = true;
    });

    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
      const btn = $("#installBtn");
      if (btn) btn.hidden = true;
      const hint = $("#installHint");
      if (hint) hint.textContent = "حراز مثبَّت بالفعل على هذا الجهاز.";
    }

    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("sw.js").catch(() => { /* لا شيء */ });
      });
    }
  }

  /* ------------------------------------------------------------------ *
   *  الحركة والتفاعل العام
   * ------------------------------------------------------------------ */
  let io = null;
  function observeReveals() {
    const items = $$(".reveal:not(.in)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((el) => el.classList.add("in"));
      return;
    }
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    items.forEach((el) => io.observe(el));
  }

  function initHeader() {
    const header = $("#siteHeader");
    const progress = $("#scrollProgress");
    const onScroll = () => {
      const y = window.scrollY || 0;
      header?.classList.toggle("scrolled", y > 8);
      if (progress) {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = h > 0 ? `${Math.min(100, (y / h) * 100)}%` : "0%";
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const toggle = $("#menuToggle");
    const nav = $("#mainNav");
    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav?.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle?.setAttribute("aria-expanded", "false");
      }
    });
  }

  function initTopics() {
    $("#topicGrid")?.addEventListener("click", (e) => {
      const btn = e.target.closest(".topic");
      if (!btn) return;
      if (btn.dataset.go === "consult") { location.hash = "#/consult"; return; }
      pendingTopic = btn.dataset.topic || "";
      location.hash = "#/consult";
      preselectTopic();
    });
  }

  function initSealTicks() {
    const g = $(".seal-ticks");
    if (!g) return;
    let out = "";
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const r1 = 140, r2 = i % 6 === 0 ? 132 : 136;
      out += `<line x1="${150 + Math.cos(a) * r1}" y1="${150 + Math.sin(a) * r1}" x2="${150 + Math.cos(a) * r2}" y2="${150 + Math.sin(a) * r2}"/>`;
    }
    g.innerHTML = out;
  }

  /* ------------------------------------------------------------------ *
   *  الإقلاع
   * ------------------------------------------------------------------ */
  function boot() {
    renderLibrary();
    initConsultForm();
    initLawyerForm();
    initReceiptActions();
    initAccountActions();
    initInstall();
    initHeader();
    initTopics();
    initSealTicks();
    observeReveals();
    route();
    document.documentElement.classList.add("ready");

    // شبكة أمان: إن لم يعمل المراقب لأي سبب، لا يبقى المحتوى مخفياً
    setTimeout(() => {
      if (!document.querySelector(".reveal.in")) {
        $$(".reveal").forEach((el) => el.classList.add("in"));
      }
    }, 1200);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
