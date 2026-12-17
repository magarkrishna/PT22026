/* =========================================================
   Krishna Magar — portfolio
   Intro · twinkling field · EN/中 · project modal · sound
   ========================================================= */
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;

  const getLang = () => (root.getAttribute("data-lang") === "zh" ? "zh" : "en");
  let lang = getLang();

  /* ---------------- Active nav link ---------------- */
  const sections = $$("main section[id]");
  const navLinks = $$(".site-nav a");

  const setActive = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    sections.forEach((section) => spy.observe(section));
  }

  /* ---------------- Reveal on scroll ---------------- */
  const revealEls = $$("[data-reveal]");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const reveal = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        reveal.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    revealEls.forEach((el, i) => {
      el.style.transitionDelay = Math.min(i * 80, 240) + "ms";
      reveal.observe(el);
    });
  }

  /* ---------------- Matrix scramble (EN ↔ 中文 on hover) ---------------- */
  const CN_GLYPHS = "的一是不了人在有我中这大为来上国个到说们地子和你生家者自之年过能可下方后多天去学对成会好发心";
  const EN_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";
  const trEls = $$(".tr");

  const isStaticChar = (ch) =>
    ch === " " || ch === "(" || ch === ")" || ch === "，" || ch === "。" ||
    ch === "·" || ch === "-" || ch === "." || ch === "/" || ch === "&" || ch === "、";

  trEls.forEach((tr) => {
    const en = $(".tr-en", tr);
    const cn = $(".tr-cn", tr);
    if (!en || !cn) return;

    const texts = new Map([
      [en, Array.from(en.textContent)],
      [cn, Array.from(cn.textContent)]
    ]);

    let timer = null;
    let active = null;

    const reset = () => {
      if (timer) { clearInterval(timer); timer = null; }
      if (active) active.textContent = texts.get(active).join("");
      active = null;
    };

    const run = () => {
      const target = getLang() === "zh" ? en : cn;
      if (active !== target) reset();
      active = target;

      const chars = texts.get(target);
      const glyphs = target === cn ? CN_GLYPHS : EN_GLYPHS;

      if (timer) { clearInterval(timer); timer = null; }
      target.textContent = "";

      const start = performance.now();
      const duration = 420;

      const tick = () => {
        const progress = Math.min((performance.now() - start) / duration, 1);
        const solved = Math.floor(progress * chars.length);
        let output = "";

        for (let i = 0; i < chars.length; i++) {
          const ch = chars[i];
          output += (i < solved || isStaticChar(ch))
            ? ch
            : glyphs[Math.floor(Math.random() * glyphs.length)];
        }

        target.textContent = output;

        if (progress >= 1) {
          clearInterval(timer);
          timer = null;
          target.textContent = texts.get(target).join("");
        }
      };

      tick();
      timer = setInterval(tick, 32);
    };

    tr.addEventListener("mouseenter", run);
    tr.addEventListener("mouseleave", reset);

    if (tr.tagName === "A") {
      tr.addEventListener("focus", run);
      tr.addEventListener("blur", reset);
    }
  });

  /* ---------------- Intro · loading screen ---------------- */
  const introEl = $("#intro");
  const introCount = $("#introCount");
  const introBar = $("#introBar");
  let introFinished = false;
  let typewriterStarted = false;

  const startTypewriter = () => {
    const heroEn = $(".hero-line .tr-en");
    if (typewriterStarted || !heroEn || reduceMotion) return;
    typewriterStarted = true;
    if (getLang() === "zh") return;

    const full = heroEn.textContent;
    heroEn.textContent = "";
    heroEn.classList.add("typing");

    let i = 0;
    setTimeout(() => {
      const tick = setInterval(() => {
        heroEn.textContent += full[i];
        i += 1;

        if (i >= full.length) {
          clearInterval(tick);
          heroEn.classList.remove("typing");
        }
      }, 30);
    }, 220);
  };

  const finishIntro = () => {
    if (introFinished) return;
    introFinished = true;

    root.classList.add("intro-done");
    startTypewriter();

    if (!introEl) return;

    introEl.classList.add("is-leaving");
    setTimeout(() => {
      root.classList.add("intro-seen");
      try { sessionStorage.setItem("km-intro", "1"); } catch (e) { /* ignore */ }
    }, 900);
  };

  if (introEl && !root.classList.contains("intro-seen")) {
    if (introCount) {
      const start = performance.now();
      const duration = 2000;

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * 100);

        introCount.textContent = String(value).padStart(3, "0");
        if (introBar) introBar.style.width = value + "%";

        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }

    introEl.addEventListener("click", finishIntro);
    document.addEventListener("keydown", finishIntro, { once: true });
    setTimeout(finishIntro, 2150);
  } else {
    startTypewriter();
  }

  /* ---------------- Twinkling star field ---------------- */
  const dotsCanvas = $("#dots");

  if (dotsCanvas && dotsCanvas.getContext) {
    const field = dotsCanvas.getContext("2d");
    const pointer = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let dots = [];
    let frameId = 0;

    const buildDots = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      dotsCanvas.width = Math.floor(width * dpr);
      dotsCanvas.height = Math.floor(height * dpr);
      dotsCanvas.style.width = width + "px";
      dotsCanvas.style.height = height + "px";
      field.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gap = width < 700 ? 34 : 40;
      dots = [];

      for (let y = gap / 2; y < height; y += gap) {
        for (let x = gap / 2; x < width; x += gap) {
          const star = Math.random() < 0.07;
          dots.push({
            bx: x + (Math.random() - 0.5) * 5,
            by: y + (Math.random() - 0.5) * 5,
            r: star ? 1.4 + Math.random() * 1.1 : 0.6 + Math.random() * 0.9,
            base: star ? 0.22 : 0.07 + Math.random() * 0.09,
            twinkle: 0.7 + Math.random() * 2.2,
            phase: Math.random() * Math.PI * 2,
            drift: 0.1 + Math.random() * 0.2
          });
        }
      }
    };

    const drawDots = (timeMs) => {
      const t = timeMs * 0.001;
      field.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let x = d.bx + Math.sin(t * d.drift + d.phase) * 2.2;
        let y = d.by + Math.cos(t * d.drift * 0.8 + d.phase) * 2.2;

        const shimmer = 0.5 + 0.5 * Math.sin(t * d.twinkle + d.phase);
        let alpha = d.base + shimmer * 0.2;

        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist2 = dx * dx + dy * dy;
        const radius = 150;

        if (dist2 < radius * radius) {
          const dist = Math.sqrt(dist2) || 1;
          const force = 1 - dist / radius;
          x += (dx / dist) * force * 16;
          y += (dy / dist) * force * 16;
          alpha = Math.max(alpha, 0.2 + force * 0.5);
        }

        field.beginPath();
        field.arc(x, y, d.r, 0, Math.PI * 2);
        field.fillStyle = "rgba(207, 201, 189, " + alpha.toFixed(3) + ")";
        field.fill();
      }
    };

    const loop = (timeMs) => {
      drawDots(timeMs);
      frameId = requestAnimationFrame(loop);
    };

    buildDots();
    drawDots(0);

    if (!reduceMotion) {
      frameId = requestAnimationFrame(loop);

      window.addEventListener("resize", buildDots);
      window.addEventListener("mousemove", (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }, { passive: true });

      document.addEventListener("mouseleave", () => {
        pointer.x = -9999;
        pointer.y = -9999;
      });

      document.addEventListener("visibilitychange", () => {
        cancelAnimationFrame(frameId);
        if (!document.hidden) frameId = requestAnimationFrame(loop);
      });
    }
  }

  /* ---------------- Project details modal ---------------- */
  const GITHUB = "https://github.com/magarkrishna";

  const PROJECTS = [
    {
      title: "Petal",
      titleZh: "花瓣",
      index: "( 01 )",
      stackEn: "Iris classification · Python · Scikit-learn",
      stackZh: "鸢尾花分类 · Python · Scikit-learn",
      img: "assets/img/work-01.svg",
      alt: "Iris flower line drawing",
      descEn: "A small scikit-learn study of the iris dataset. I compared a few classifiers, looked at what the confusion matrix actually got wrong, and wrapped the best one in a form that returns a species and a confidence score. The surprise was how much three simple measurements can tell you.",
      descZh: "一个关于鸢尾花数据集的小型 scikit-learn 练习。我比较了几种分类器，查看混淆矩阵究竟错在哪里，并把最好的一个包装成返回物种和置信度的表单。最让我意外的是，三个简单的测量值就能说明这么多。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Roadsense",
      titleZh: "路感",
      index: "( 02 )",
      stackEn: "Vehicle segmentation & speed · Python · OpenCV · PyTorch",
      stackZh: "实时车辆分割与测速 · Python · OpenCV · PyTorch",
      img: "assets/img/work-02.svg",
      alt: "Car in a detection box",
      descEn: "A real-time vehicle detector and segmenter built with OpenCV and PyTorch. It draws a box and a mask around each car, then estimates speed from how quickly the box moves between frames. Tuning it until the video felt live was the real work.",
      descZh: "用 OpenCV 和 PyTorch 构建的实时车辆检测与分割器。它为每辆车画出边界框和掩码，再根据框在帧间移动的速度估算车速。真正的功夫在于反复调参，直到视频看起来是实时的。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Reelhouse",
      titleZh: "影舍",
      index: "( 03 )",
      stackEn: "Movie recommender · Python · Flask · JavaScript",
      stackZh: "电影推荐网站 · Python · Flask · JavaScript",
      img: "assets/img/work-03.svg",
      alt: "Film strip illustration",
      descEn: "A film recommender with a small, explainable model: pick a few films you like and it suggests neighbours based on genre, mood and rating. Flask on the back end, plain JavaScript on the front, and a short 'why this one?' note beside every suggestion.",
      descZh: "一个模型小巧、可解释的电影推荐器：选出几部喜欢的电影，它会根据类型、氛围和评分推荐相近的作品。后端是 Flask，前端是原生 JavaScript，每条推荐旁都有一句“为什么推荐它”。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Platewise",
      titleZh: "餐盘",
      index: "( 04 )",
      stackEn: "Food classifier · Python · TensorFlow · Flask",
      stackZh: "食物分类器 · Python · TensorFlow · Flask",
      img: "assets/img/work-04.svg",
      alt: "Noodle bowl illustration",
      descEn: "A food image classifier trained on a compact dataset and served through a Flask upload page. It returns the dish and a confidence score — and it is honest when a plate does not look like anything it has seen before.",
      descZh: "一个在紧凑数据集上训练的食物图像分类器，通过 Flask 上传页面提供服务。它返回菜品名称和置信度，遇到没见过的盘子时会诚实地表示不确定。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Echo",
      titleZh: "回声",
      index: "( 05 )",
      stackEn: "Personal chatbot · Python · NLP · Flask",
      stackZh: "个人聊天机器人 · Python · NLP · Flask",
      img: "assets/img/work-05.svg",
      alt: "Chat bubbles illustration",
      descEn: "A small chatbot with a personality rather than a giant model. It remembers a few facts, asks follow-up questions, and says 'I don't know' when it doesn't. Most of the project was dialogue design and edge cases, not training.",
      descZh: "一个更像有性格而不是靠巨型模型的聊天机器人。它记得一些事实、会追问，也会在不知道时说“我不知道”。项目的大部分工作是对话设计和边界情况，而不是训练。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Hanzi",
      titleZh: "汉字",
      index: "( 06 )",
      stackEn: "Learning Chinese · HTML · CSS · JavaScript",
      stackZh: "学中文网站 · HTML · CSS · JavaScript",
      img: "assets/img/work-06.svg",
      alt: "Chinese character grid",
      descEn: "A practice site for Chinese characters: stroke order, tones and a simple spaced-repetition queue. Built as a static front end so it opens instantly on a phone between classes.",
      descZh: "一个汉字练习网站：笔顺、声调，以及简单的间隔重复队列。它被做成纯静态前端，方便在课间用手机瞬间打开。",
      links: [{ label: "GitHub", url: GITHUB }]
    },
    {
      title: "Field Notes",
      titleZh: "田野笔记",
      index: "( 07 )",
      stackEn: "This website · HTML · CSS · Nginx · Docker",
      stackZh: "个人作品集网站 · HTML · CSS · Nginx · Docker",
      img: "assets/img/work-07.svg",
      alt: "Browser window illustration",
      descEn: "This portfolio. A hand-written editorial layout with a twinkling star field, typewriter translations, a small click-sound layer and project notes in a modal. Served by Nginx from a Docker image, which is the whole point of the exercise.",
      descZh: "这个作品集本身。手写的编辑式排版，配以闪烁星场、打字机式中英切换、轻微的点击音效和项目弹窗说明。由 Docker 镜像里的 Nginx 提供服务——这正是这次练习的意义。",
      links: [
        { label: "GitHub", url: GITHUB },
        { label: "Live", labelZh: "在线预览", url: "https://magarkrishna.github.io/Portfolio/" }
      ]
    }
  ];

  const modal = $("#projectModal");
  const modalPanel = $(".modal-panel", modal || document);
  const modalClose = $("#modalClose");
  let lastFocused = null;
  let currentProject = null;

  const renderProject = (index) => {
    const project = PROJECTS[index];
    if (!project || !modal) return;

    currentProject = index;
    const zh = getLang() === "zh";

    const img = $("#modalImg");
    img.src = project.img;
    img.alt = project.alt;

    $("#modalIndex").textContent = project.index;
    $("#modalTitle").textContent = zh ? project.titleZh : project.title;
    $("#modalCn").textContent = zh ? project.title : project.titleZh;
    $("#modalDesc").textContent = zh ? project.descZh : project.descEn;
    $("#modalStack").textContent = zh ? project.stackZh : project.stackEn;

    const links = $("#modalLinks");
    links.textContent = "";
    project.links.forEach((link) => {
      const a = document.createElement("a");
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.setAttribute("data-cursor", "Open");
      a.textContent = (zh && link.labelZh ? link.labelZh : link.label) + " ↗";
      links.appendChild(a);
    });
  };

  const openProject = (index, trigger) => {
    if (!modal) return;

    lastFocused = trigger || document.activeElement;
    renderProject(index);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    $$(".site-header, main, .site-footer").forEach((el) => el.setAttribute("inert", ""));

    if (modalClose) modalClose.focus();
    else if (modalPanel) modalPanel.focus();
  };

  const closeProject = () => {
    if (!modal || !modal.classList.contains("is-open")) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    currentProject = null;

    $$(".site-header, main, .site-footer").forEach((el) => el.removeAttribute("inert"));

    if (lastFocused && lastFocused.focus) lastFocused.focus();
  };

  $$(".project").forEach((button) => {
    button.addEventListener("click", () => {
      openProject(Number(button.dataset.project), button);
    });
  });

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) closeProject();
    });

    const focusables = () =>
      $$("a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])", modalPanel)
        .filter((el) => el.offsetParent !== null);

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeProject();
        return;
      }

      if (e.key !== "Tab") return;

      const items = focusables();
      if (!items.length) {
        e.preventDefault();
        if (modalPanel) modalPanel.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const inside = modalPanel.contains(document.activeElement);

      if (e.shiftKey) {
        if (!inside || document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (!inside || document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------------- Copy email ---------------- */
  const mailBtn = $("#copyMail");
  const mailTip = $("#mailTip");

  const legacyCopy = (text) => {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(area);
    return ok;
  };

  if (mailBtn) {
    let timer = null;

    mailBtn.addEventListener("click", async () => {
      const text = mailBtn.getAttribute("data-copy") || "";
      let ok = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch (err) {
          ok = legacyCopy(text);
        }
      } else {
        ok = legacyCopy(text);
      }

      if (mailTip) {
        const zh = getLang() === "zh";
        mailTip.textContent = ok
          ? (zh ? "( 已复制 )" : "( copied! )")
          : (zh ? "( 请选择复制 )" : "( select & copy )");
      }
      mailBtn.classList.add("is-copied");

      if (!ok) {
        const range = document.createRange();
        range.selectNodeContents(mailBtn.firstElementChild || mailBtn);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
      }

      if (timer) clearTimeout(timer);
      timer = setTimeout(() => mailBtn.classList.remove("is-copied"), 2200);
    });
  }

  /* ---------------- Custom cursor ---------------- */
  const cursor = $("#cursor");
  const cursorLabel = $("#cursorLabel");

  if (cursor && finePointer && !reduceMotion) {
    document.documentElement.classList.add("has-cursor");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let tx = x;
    let ty = y;

    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    }, { passive: true });

    const paint = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      cursor.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      requestAnimationFrame(paint);
    };
    requestAnimationFrame(paint);

    document.addEventListener("mouseover", (e) => {
      const target = e.target.closest("a, button, [data-cursor]");
      if (!target) return;
      cursor.classList.add("is-large");
      if (cursorLabel) cursorLabel.textContent = target.getAttribute("data-cursor") || "";
    });

    document.addEventListener("mouseout", (e) => {
      const target = e.target.closest("a, button, [data-cursor]");
      if (!target) return;
      if (e.relatedTarget && target.contains(e.relatedTarget)) return;
      cursor.classList.remove("is-large");
      if (cursorLabel) cursorLabel.textContent = "";
    });

    document.addEventListener("mouseleave", () => { cursor.style.opacity = "0"; });
    document.addEventListener("mouseenter", () => { cursor.style.opacity = "1"; });
  }

  /* ---------------- Click sound ---------------- */
  const soundBtn = $("#soundToggle");
  let soundOn = true;

  try {
    if (localStorage.getItem("km-sound") === "off") soundOn = false;
  } catch (e) { /* storage blocked */ }

  const syncSoundLabel = () => {
    if (!soundBtn) return;
    const zh = getLang() === "zh";
    soundBtn.setAttribute(
      "aria-label",
      soundOn
        ? (zh ? "关闭声音" : "Disable sound")
        : (zh ? "开启声音" : "Enable sound")
    );
  };

  let audioCtx = null;

  const audio = () => {
    if (!audioCtx) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      audioCtx = new AudioCtor();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  };

  const clickSound = () => {
    if (!soundOn) return;
    const ctx = audio();
    if (!ctx) return;

    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(820, t);
    osc.frequency.exponentialRampToValueAtTime(340, t + 0.07);

    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.05, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.13);
  };

  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target;
    if (target instanceof Element && target.closest("a, button, [data-sound]")) clickSound();
  }, { passive: true });

  /* ---------------- Gentle ambient music ---------------- */
  let ambient = null;

  const buildAmbient = (ctx) => {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 3);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1600;
    filter.Q.value = 0.4;
    filter.connect(master);

    const notes = [220, 261.63, 329.63, 440];   // A3 · C4 · E4 · A4 (A minor)
    const levels = [0.5, 0.35, 0.3, 0.16];

    const oscs = [];

    notes.forEach((freq, i) => {
      for (let d = -1; d <= 1; d += 2) {
        const osc = ctx.createOscillator();
        osc.type = i === 3 ? "triangle" : "sine";
        osc.frequency.value = freq;
        osc.detune.value = d * 4;

        const gain = ctx.createGain();
        gain.gain.value = levels[i] * 0.5;
        osc.connect(gain);
        gain.connect(filter);
        osc.start();
        oscs.push(osc);
      }
    });

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.06;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.015;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();

    const leadBus = ctx.createGain();
    leadBus.gain.value = 0.5;
    leadBus.connect(ctx.destination);

    const leadNotes = [523.25, 659.25, 783.99, 659.25];  // C5 · E5 · G5 · E5

    const playLead = (freq) => {
      if (!ambient) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.055, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);

      osc.connect(gain);
      gain.connect(leadBus);
      osc.start(t);
      osc.stop(t + 2.5);
    };

    ambient = {
      ctx,
      master,
      oscs,
      lfo,
      leadBus,
      leadStep: 0,
      leadTimer: null,
      leadStart: null
    };

    ambient.leadStart = setTimeout(() => {
      playLead(leadNotes[0]);
      ambient.leadStep = 1;
    }, 500);

    ambient.leadTimer = setInterval(() => {
      if (!ambient) return;
      playLead(leadNotes[ambient.leadStep % leadNotes.length]);
      ambient.leadStep += 1;
    }, 2600);

    document.documentElement.dataset.music = "on";
  };

  const startAmbient = () => {
    if (!soundOn || ambient) return;
    const ctx = audio();
    if (!ctx) return;

    if (ctx.state === "suspended") {
      ctx.resume().then(() => {
        if (soundOn && !ambient) buildAmbient(ctx);
      }).catch(() => { /* ignored */ });
      return;
    }

    buildAmbient(ctx);
  };

  const stopAmbient = () => {
    if (!ambient) return;
    const { ctx, master, oscs, lfo, leadBus, leadTimer, leadStart } = ambient;
    ambient = null;

    if (leadTimer) clearInterval(leadTimer);
    if (leadStart) clearTimeout(leadStart);

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setTargetAtTime(0.0001, now, 0.3);
    leadBus.gain.setTargetAtTime(0.0001, now, 0.3);

    setTimeout(() => {
      oscs.forEach((osc) => { try { osc.stop(); } catch (err) { /* already stopped */ } });
      try { lfo.stop(); } catch (err) { /* already stopped */ }
    }, 1400);

    document.documentElement.dataset.music = "off";
  };

  const unlockAmbient = () => { if (soundOn) startAmbient(); };
  document.addEventListener("pointerdown", unlockAmbient, { once: true });
  document.addEventListener("keydown", unlockAmbient, { once: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopAmbient();
    else if (soundOn) startAmbient();
  });

  if (soundBtn) {
    syncSoundLabel();

    soundBtn.addEventListener("click", () => {
      soundOn = !soundOn;
      try { localStorage.setItem("km-sound", soundOn ? "on" : "off"); } catch (e) { /* ignore */ }
      syncSoundLabel();

      if (soundOn) {
        clickSound();
        startAmbient();
      } else {
        stopAmbient();
      }
    });
  }

  /* ---------------- Language mode ---------------- */
  const langToggle = $("#langToggle");

  const applyLang = (next, persist) => {
    lang = next === "zh" ? "zh" : "en";
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");

    if (persist) {
      try { localStorage.setItem("km-lang", lang); } catch (e) { /* ignore */ }
    }

    document.title = lang === "zh"
      ? "Krishna Magar — 软件工程"
      : "Krishna Magar — Software Engineering";

    if (langToggle) {
      $$(".lang-opt", langToggle).forEach((el) => {
        el.classList.toggle("is-active", el.getAttribute("data-lang-opt") === lang);
      });
      langToggle.setAttribute("aria-label", lang === "zh" ? "Switch to English" : "切换到中文");
    }

    const nav = $(".site-nav");
    if (nav) nav.setAttribute("aria-label", lang === "zh" ? "页面导航" : "Sections");

    const zh = lang === "zh";
    trEls.forEach((tr) => {
      const en = $(".tr-en", tr);
      const cn = $(".tr-cn", tr);
      if (!en || !cn) return;
      if (zh) {
        en.setAttribute("aria-hidden", "true");
        cn.removeAttribute("aria-hidden");
      } else {
        cn.setAttribute("aria-hidden", "true");
        en.removeAttribute("aria-hidden");
      }
    });

    syncSoundLabel();

    if (mailTip && mailBtn && mailBtn.classList.contains("is-copied")) {
      mailTip.textContent = zh ? "( 已复制 )" : "( copied! )";
    }

    if (currentProject !== null) renderProject(currentProject);
  };

  if (langToggle) {
    langToggle.addEventListener("click", () => {
      applyLang(getLang() === "en" ? "zh" : "en", true);
    });
  }

  /* ---------------- Year ---------------- */
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* Initial language UI (data-lang was set before paint) */
  applyLang(getLang(), false);
})();
