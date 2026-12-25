/**
 * 谬误与真理（www.miuwuu.cn）· 纯静态渲染与交互引擎（0 表单、非交互式合规版）
 */

(function () {
  const DATA = window.MIUWU_SITE;
  if (!DATA) return;

  const state = {
    route: parseRoute(),
    activeSlice: DATA.slices[0].id,
    activeCategory: "全部",
    selectedTopicIdx: 0,
    mobileMenuOpen: false,
  };

  const NAV_ITEMS = [
    { id: "work", label: "项目" },
    { id: "lab", label: "实验室" },
    { id: "notes", label: "文章" },
    { id: "collab", label: "交流" },
    { id: "about", label: "关于" },
  ];

  function parseRoute() {
    const raw = (location.hash || "#/").replace(/^#\/?/, "").split("?")[0].trim();
    const valid = ["", "work", "lab", "notes", "collab", "about", "contact"];
    return valid.includes(raw) ? raw : "";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("is-show"), 2200);
  }

  async function copyText(text, okMsg) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg || "已复制：" + text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      showToast(okMsg || "已复制：" + text);
    }
  }

  function setTheme(theme) {
    const t = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    const metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = t;
    try {
      localStorage.setItem("miuwu-site-theme", t);
    } catch (_) {}
    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      const active = btn.dataset.themeBtn === t;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function navigate(route, opts) {
    const target = route || "";
    if (opts && typeof opts.topicIdx === "number") {
      state.selectedTopicIdx = opts.topicIdx;
    }
    const hash = target ? "#/" + target : "#/";
    if (location.hash !== hash) {
      location.hash = hash;
    } else {
      state.route = target;
      render();
    }
    state.mobileMenuOpen = false;
    updateMobileDrawer();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateMobileDrawer() {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.classList.toggle("is-open", state.mobileMenuOpen);
  }

  function renderNavState() {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("is-active", el.dataset.nav === state.route);
    });
  }

  function renderHeroAtmosphere() {
    const positions = [
      { left: "11%", h: "42%", delay: "0.2s" },
      { left: "34%", h: "28%", delay: "1.4s" },
      { left: "41%", h: "56%", delay: "0.8s" },
      { left: "46%", h: "36%", delay: "2.1s" },
      { left: "51%", h: "64%", delay: "0.4s" },
      { left: "55%", h: "48%", delay: "1.9s" },
      { left: "59%", h: "72%", delay: "1.1s" },
      { left: "63%", h: "40%", delay: "2.6s" },
      { left: "68%", h: "58%", delay: "0.7s" },
      { left: "77%", h: "34%", delay: "1.7s" },
      { left: "89%", h: "46%", delay: "2.3s" },
    ];
    const raysHtml = positions
      .map(
        (p) =>
          `<span class="hero-ray" style="left:${p.left};height:${p.h};animation-delay:${p.delay};"></span>`
      )
      .join("");

    return `
      <div class="hero-atmosphere" aria-hidden="true">
        <div class="hero-glow"></div>
        <div class="hero-rays">${raysHtml}</div>
        <svg class="hero-sparkle" style="top:14%;left:4%;" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>
        </svg>
        <svg class="hero-sparkle" style="top:64%;left:2.2%;animation-delay:2.2s;" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>
        </svg>
      </div>
    `;
  }

  function renderPortraitCard(compact) {
    const src = DATA.meta.portraitPrimary;
    return `
      <div class="portrait-frame" ${compact ? 'style="max-width:340px;"' : ""}>
        <svg class="portrait-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8Z"/>
        </svg>
        <div class="portrait-media">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(DATA.meta.name)}" />
        </div>
        <div class="portrait-caption-bar">
          <span>${escapeHtml(DATA.meta.portraitCaption)}</span>
          <span style="font-family:var(--font-mono);font-size:11.5px;">${escapeHtml(
            DATA.meta.portraitSubcaption
          )}</span>
        </div>
      </div>
    `;
  }

  function renderSliceVisual(type) {
    if (type === "brain") {
      return `
        <div class="diagram-header">
          <span>LOCAL SHARED BRAIN</span>
          <span>v3 · 3 LAYERS</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node is-highlight">
            <strong>01 全局层 · 关于我 & 核心原则</strong>
            <span>必读地图</span>
          </div>
          <div class="diagram-node">
            <strong>02 业务层 · 流程、原件与复盘</strong>
            <span>当轮写回</span>
          </div>
          <div class="diagram-node">
            <strong>03 快照层 · 本地白名单回退</strong>
            <span>一秒回滚</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>物理分窗 · 大脑合一</span>
          <span>0 传话筒</span>
        </div>
      `;
    }
    if (type === "pipeline") {
      return `
        <div class="diagram-header">
          <span>60-POINT AI PIPELINE</span>
          <span>48H LOOP</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>一线评论清洗 → 抓真实摩擦</strong>
            <span>六筛子</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>夜间多岗批产 → 质检与去重</strong>
            <span>自动接力</span>
          </div>
          <div class="diagram-node">
            <strong>白天手机实发 → 48h 真数据复盘</strong>
            <span>因果迭代</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>三年一线沉淀 · 半年全自动化</span>
          <span>脱敏方法论</span>
        </div>
      `;
    }
    if (type === "munger") {
      return `
        <div class="diagram-header">
          <span>DECISION PROTOCOL</span>
          <span>4 STEPS</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>剥 · 剥外壳定真题</strong>
            <span>事实 vs 脑补</span>
          </div>
          <div class="diagram-node">
            <strong>挖 · 挖底牌看结构</strong>
            <span>激励 & 约束</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>砍 · 砍自己防盲区</strong>
            <span>反方 & 二阶</span>
          </div>
          <div class="diagram-node">
            <strong>押 · 落判断留验点</strong>
            <span>最小可逆动作</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="diagram-header">
        <span>MAC TELEPROMPTER</span>
        <span>BUILT IN 1 NIGHT</span>
      </div>
      <div class="diagram-body">
        <div class="diagram-node is-highlight">
          <strong>贴近摄像头 · 全文 / 关键词秒切</strong>
          <span>HOTKEY</span>
        </div>
        <div class="diagram-node">
          <strong>演示窗上下错开 · 录屏不穿帮</strong>
          <span>CLEAN REC</span>
        </div>
        <div class="diagram-node">
          <strong>真实卡点 → 当晚做出能用版本</strong>
          <span>SELF-USE FIRST</span>
        </div>
      </div>
      <div class="diagram-header">
        <span>FROM FRICTION TO TOOL</span>
        <span>MIUWUU LAB</span>
      </div>
    `;
  }

  function renderSocialCards() {
    return `
      <div class="social-cards-grid">
        ${DATA.socials
          .map((s) => {
            const openBtn = s.url
              ? `<a class="chip-btn" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer">前往查看 ↗</a>`
              : "";
            const copyBtn = s.copyValue
              ? `<button class="chip-btn" type="button" data-copy="${escapeHtml(
                  s.copyValue
                )}" data-copy-msg="已复制${escapeHtml(s.platform)}：${escapeHtml(
                  s.copyValue
                )}">${escapeHtml(s.copyLabel)}</button>`
              : "";
            return `
              <article class="social-card">
                <div>
                  <div class="social-top">
                    <span class="social-platform">${escapeHtml(s.platform)}</span>
                    <span class="social-badge">${escapeHtml(s.badge)}</span>
                  </div>
                  <h3 class="social-name">${escapeHtml(s.name)}</h3>
                  <div class="social-handle">${escapeHtml(s.handle)}</div>
                  ${
                    s.subHandle
                      ? `<div class="social-handle" style="margin-top:2px;">${escapeHtml(
                          s.subHandle
                        )}</div>`
                      : ""
                  }
                  <p class="social-desc" style="margin-top:12px;">${escapeHtml(s.desc)}</p>
                </div>
                <div class="social-actions">
                  ${copyBtn}
                  ${openBtn}
                </div>
              </article>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderHome() {
    const activeSliceObj =
      DATA.slices.find((s) => s.id === state.activeSlice) || DATA.slices[0];
    const comm = DATA.collab.community;

    return `
      <section class="section-band is-hero">
        ${renderHeroAtmosphere()}
        <div class="hero-grid">
          <div>
            <h1 class="hero-title">
              ${escapeHtml(DATA.hero.line1)}<br/>
              ${escapeHtml(DATA.hero.line2Prefix)}<span class="hero-highlight">${escapeHtml(
      DATA.hero.line2Highlight
    )}<svg class="hero-underline" viewBox="0 0 210 18" preserveAspectRatio="none" aria-hidden="true">
                <path class="underline-path" d="M4 13 C 54 6, 148 5, 206 11" />
              </svg></span>${escapeHtml(DATA.hero.line2Suffix)}
            </h1>
            <div class="hero-copy">
              ${DATA.hero.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
            </div>
            <div class="hero-actions">
              <div class="btn-pill-group">
                <button class="btn-pill-outline" type="button" data-go="work">
                  ${escapeHtml(DATA.hero.primaryCta)}
                </button>
                <button class="btn-circle-icon" type="button" data-go="work" aria-label="进入项目页">
                  ↗
                </button>
              </div>
              <button class="link-accent" type="button" data-go="lab">
                ${escapeHtml(DATA.hero.secondaryCta)} →
              </button>
            </div>
          </div>
          <div>${renderPortraitCard(false)}</div>
        </div>

        <div class="metrics-strip" aria-label="实战与积累概览">
          ${DATA.hero.metrics
            .map(
              (m) => `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我在做的三件事</h2>
          </div>
          <button class="section-action" type="button" data-go="about">关于我 →</button>
        </div>

        <div class="pillars-grid">
          ${DATA.pillars
            .map(
              (p) => `
                <button class="pillar-card ${p.accent === "blue" ? "is-blue" : ""}" type="button" data-go="${escapeHtml(
                p.route
              )}">
                  <div>
                    <div class="pillar-meta">
                      <span class="pillar-num">${escapeHtml(p.index)}</span>
                      <span>${escapeHtml(p.tag)}</span>
                    </div>
                    <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
                    <p class="pillar-desc">${escapeHtml(p.desc)}</p>
                  </div>
                  <span class="pillar-cta">${escapeHtml(p.cta)} ↗</span>
                </button>
              `
            )
            .join("")}
        </div>

        <div class="exploring-block">
          <div class="section-head" style="margin-bottom:18px;">
            <div class="section-title-wrap">
              <h2 class="section-title" style="font-size:1.45rem;">最近在研究</h2>
              <span class="section-en">Currently exploring</span>
            </div>
            <button class="section-action" type="button" data-go="lab">进入实验室 ↗</button>
          </div>
          <div class="exploring-list">
            ${DATA.exploring
              .map(
                (item) => `
                  <button class="exploring-row" type="button" data-go="${escapeHtml(item.route)}">
                    <span class="exploring-name">${escapeHtml(item.name)}</span>
                    <span class="exploring-summary">${escapeHtml(item.summary)}</span>
                    <span class="exploring-arrow">↗</span>
                  </button>
                `
              )
              .join("")}
          </div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <h2 class="section-title">一些正在跑的切片与原稿</h2>
            <p class="section-sub">关于系统架构、思考方法、效率小工具和真实踩坑，保留了一些当时写下的原话。</p>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="项目与思考切片切换">
            ${DATA.slices
              .map(
                (s) => `
                  <button
                    class="tab-btn ${s.id === activeSliceObj.id ? "is-active" : ""}"
                    role="tab"
                    aria-selected="${s.id === activeSliceObj.id}"
                    type="button"
                    data-slice="${escapeHtml(s.id)}"
                  >${escapeHtml(s.tab)}</button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="slice-card">
          <div class="slice-visual">
            ${renderSliceVisual(activeSliceObj.visualType)}
          </div>
          <div>
            <div class="slice-caption">${escapeHtml(activeSliceObj.caption)}</div>
            <blockquote class="slice-quote">${escapeHtml(activeSliceObj.quote)}</blockquote>
            <p class="slice-body">${escapeHtml(activeSliceObj.body)}</p>
            <p class="slice-note">${escapeHtml(activeSliceObj.note)}</p>
            ${
              activeSliceObj.articleId
                ? `<button class="slice-link" type="button" data-article="${escapeHtml(
                    activeSliceObj.articleId
                  )}">${escapeHtml(activeSliceObj.ctaText)} ↗</button>`
                : `<button class="slice-link" type="button" data-go="${escapeHtml(
                    activeSliceObj.route || "work"
                  )}">${escapeHtml(activeSliceObj.ctaText)} ↗</button>`
            }
          </div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <div class="section-title-wrap">
              <h2 class="section-title">开放交流的方向与 2027 AI 交流群</h2>
              <span class="section-en">Connect & Community</span>
            </div>
            <p class="section-sub">把我亲自跑通的内容工作台、超级 AI 助理与 AI 小红书实战经验整理出来，欢迎同频朋友加微信沟通或进群交流。</p>
          </div>
          <button class="section-action" type="button" data-go="collab">展开全部方向 →</button>
        </div>

        <div class="two-col-grid">
          ${DATA.collab.services
            .map(
              (s) => `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <span class="pillar-num">${escapeHtml(s.index)}</span>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(s.badge)}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.metaNote)}</span>
                    <button
                      class="service-link-btn"
                      type="button"
                      data-copy="${escapeHtml(DATA.meta.wechatId)}"
                      data-copy-msg="已复制微信号 zengZKJ（添加请备注：${escapeHtml(s.title)}）"
                    >复制微信 zengZKJ 细聊 →</button>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>

        <div class="home-membership-strip">
          <div class="home-membership-left">
            <div class="pillar-meta" style="margin-bottom:8px;">
              <span class="pillar-num">${escapeHtml(comm.index)}</span>
              <span>${escapeHtml(comm.tag)}</span>
              <span class="service-badge is-hot">${escapeHtml(comm.badge)}</span>
            </div>
            <h3 class="home-membership-title">${escapeHtml(comm.title)}</h3>
            <p class="home-membership-desc">${escapeHtml(comm.summary)}</p>
          </div>
          <div class="home-membership-right">
            <div class="home-membership-actions">
              <button
                class="btn-solid-primary"
                type="button"
                data-copy="${escapeHtml(DATA.meta.wechatId)}"
                data-copy-msg="已复制微信号 zengZKJ，添加请备注「2027AI」"
              >加微信备注「2027AI」入群</button>
              <button class="chip-btn" type="button" data-go="collab">看交流详情</button>
            </div>
            <span class="membership-unit">${escapeHtml(comm.joinHint)}</span>
          </div>
        </div>
      </section>

      <section class="section-band is-compact">
        <div class="section-head">
          <div>
            <h2 class="section-title">在这些地方找到我</h2>
            <p class="section-sub">个人微信直接交流与进群，公众号写深度复盘，抖音真人出镜聊实战，X 留一句话判断与日常观察。</p>
          </div>
          <button class="section-action" type="button" data-go="contact">查看全部联系方式 →</button>
        </div>
        ${renderSocialCards()}
      </section>

      <section class="section-band is-compact">
        <div class="cta-banner">
          <div>
            <h2>有意思的事，欢迎一起交流。</h2>
            <p>无论是内容工作台搭建、超级 AI 助理、小红书 AI 实践，还是想加入 2027 AI 交流群认识同频朋友，直接加微信 zengZKJ 备注来意即可。</p>
          </div>
          <div class="btn-pill-group">
            <button
              class="btn-pill-outline"
              type="button"
              data-copy="zengZKJ"
              data-copy-msg="已复制微信号：zengZKJ（添加请备注来意）"
            >复制微信 zengZKJ</button>
            <button class="btn-circle-icon" type="button" data-go="contact" aria-label="前往联系页">→</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderWork() {
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">正在做的项目</h1>
        <p class="page-hero-desc">
          不讲虚的概念，这里只放我当下真正在跑、每天用现实数据校验的四条线。对外完整分享思路、系统结构和踩坑经验，具体在营品类与店铺保持脱敏。
        </p>
        <div class="metrics-strip" style="margin-top:32px;">
          ${DATA.hero.metrics
            .map(
              (m) => `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="work-detail-stack">
          ${DATA.projects
            .map(
              (p) => `
                <article class="work-detail-card">
                  <div class="lab-tool-head">
                    <div>
                      <div class="pillar-meta" style="margin-bottom:8px;">
                        <span class="pillar-num">${escapeHtml(p.index)}</span>
                        <span>${escapeHtml(p.role)}</span>
                      </div>
                      <h2 class="lab-tool-name" style="font-size:25px;">${escapeHtml(p.name)}</h2>
                    </div>
                    <span class="social-badge">${escapeHtml(p.status)} · ${escapeHtml(p.metric)}</span>
                  </div>
                  <p class="slice-body" style="margin-top:12px;">${escapeHtml(p.details.background)}</p>
                  <ul class="work-bullets">
                    ${p.details.approach.map((line) => `<li>${escapeHtml(line)}</li>`).join("")}
                  </ul>
                  <div class="boundary-note">${escapeHtml(p.details.boundary)}</div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderLab() {
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">谬误的实验室</h1>
        <p class="page-hero-desc">
          一些正在研究的问题、为了解决自己真实麻烦做出来的工具和 Skill，以及一两个小时搓出来的互动小实验。有的已经天天在用，有的还在反复推翻重写。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">正在研究</h2>
            <span class="section-en">Current explorations</span>
          </div>
        </div>
        <div class="lab-explore-grid">
          ${DATA.exploring
            .map(
              (e, idx) => `
                <article class="lab-explore-card">
                  <div class="pillar-meta" style="justify-content:space-between;">
                    <span class="pillar-num">0${idx + 1}</span>
                    <span>${escapeHtml(e.label)}</span>
                  </div>
                  <h3 class="pillar-title" style="font-family:var(--font-mono);font-size:17px;">${escapeHtml(
                    e.name
                  )}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(e.detail)}</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">自用工具与 Skill 档案</h2>
            <span class="section-en">Tools & Skills</span>
          </div>
        </div>
        <div class="lab-tool-stack">
          ${DATA.labTools
            .map(
              (t) => `
                <article class="lab-tool-card">
                  <div class="lab-tool-head">
                    <div>
                      <span class="social-platform">${escapeHtml(t.tag)}</span>
                      <h3 class="lab-tool-name" style="margin-top:4px;">${escapeHtml(t.name)}</h3>
                    </div>
                    <span class="social-badge">${escapeHtml(t.status)}</span>
                  </div>
                  <p class="slice-body" style="margin:0;">${escapeHtml(t.desc)}</p>
                  <div class="lab-caps-grid">
                    ${t.capabilities
                      .map(
                        (c) => `
                          <div class="lab-cap-box">
                            <h4>${escapeHtml(c.title)}</h4>
                            <p>${escapeHtml(c.text)}</p>
                          </div>
                        `
                      )
                      .join("")}
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderNotes() {
    const categories = ["全部", "AI 与工作方式", "思考与判断", "真实随笔"];
    const featured = DATA.articles.filter((a) => a.featured);
    const filtered =
      state.activeCategory === "全部"
        ? DATA.articles
        : DATA.articles.filter((a) => a.category === state.activeCategory);

    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">文章与思考</h1>
        <p class="page-hero-desc">
          关于 AI 工作流、小红书电商实操、芒格思考框架，以及一些平时冒出来的真实念头。全部来自一手踩坑，点击任意一篇可直接在站内读完。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">精选长文与方法</h2>
          </div>
          <span class="section-en">点击卡片站内全文阅读</span>
        </div>
        <div class="featured-articles-grid">
          ${featured
            .map(
              (a) => `
                <button class="article-card" type="button" data-article="${escapeHtml(a.id)}">
                  <div>
                    <div class="article-meta-row">
                      <span class="article-cat">${escapeHtml(a.category)}</span>
                      <span>${escapeHtml(a.date)}</span>
                    </div>
                    <h3>${escapeHtml(a.title)}</h3>
                    <p>${escapeHtml(a.excerpt)}</p>
                  </div>
                  <div class="article-meta-row" style="margin-bottom:0;">
                    <span>${escapeHtml(a.channel)}</span>
                    <span style="color:var(--text);">阅读全文 ↗</span>
                  </div>
                </button>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">全部记录</h2>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="文章分类筛选">
            ${categories
              .map(
                (c) => `
                  <button
                    class="tab-btn ${state.activeCategory === c ? "is-active" : ""}"
                    type="button"
                    data-cat="${escapeHtml(c)}"
                  >${escapeHtml(c)}</button>
                `
              )
              .join("")}
          </div>
        </div>

        <div class="article-list">
          ${filtered
            .map(
              (a) => `
                <button class="article-list-row" type="button" data-article="${escapeHtml(a.id)}">
                  <div>
                    <div class="pillar-meta" style="margin-bottom:6px;">
                      <span class="pillar-num">${escapeHtml(a.category)}</span>
                      <span>${escapeHtml(a.date)}</span>
                      <span>${escapeHtml(a.channel)}</span>
                    </div>
                    <h3 class="pillar-title" style="margin:0 0 6px;font-size:19px;">${escapeHtml(
                      a.title
                    )}</h3>
                    <p class="pillar-desc" style="margin:0;">${escapeHtml(a.excerpt)}</p>
                  </div>
                  <span class="row-circle">↗</span>
                </button>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  function renderCollab() {
    const comm = DATA.collab.community;
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">交流方向与 2027 AI 交流群</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.collab.intro)}</p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我可以提供与深入交流的四个方向</h2>
            <span class="section-en">Ways We Can Work & Learn Together</span>
          </div>
          <button
            class="section-action"
            type="button"
            data-copy="${escapeHtml(DATA.meta.wechatId)}"
            data-copy-msg="已复制微信号：${escapeHtml(DATA.meta.wechatId)}"
          >复制微信 ${escapeHtml(DATA.meta.wechatId)} →</button>
        </div>

        <div class="two-col-grid">
          ${DATA.collab.services
            .map(
              (s) => `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <div class="pillar-meta" style="margin-bottom:0;">
                        <span class="pillar-num">${escapeHtml(s.index)}</span>
                        <span>${escapeHtml(s.tag)}</span>
                      </div>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(s.badge)}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                    <ul class="service-bullets">
                      ${s.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}
                    </ul>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.metaNote)}</span>
                    <div class="service-actions">
                      <button
                        class="btn-solid-primary service-cta-sm"
                        type="button"
                        data-copy="${escapeHtml(DATA.meta.wechatId)}"
                        data-copy-msg="已复制微信号 zengZKJ，添加请备注：${escapeHtml(s.title)}"
                      >复制微信 zengZKJ 聊一聊</button>
                      <button
                        class="chip-btn"
                        type="button"
                        data-copy="${escapeHtml(s.greetText)}"
                        data-copy-msg="已复制打招呼备注文案，加微信直接粘贴即可"
                      >复制备注话术</button>
                    </div>
                  </div>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">2027 AI 交流群</h2>
            <span class="section-en">2027 AI Community</span>
          </div>
        </div>

        <article class="membership-card">
          <div class="membership-main">
            <div class="pillar-meta" style="margin-bottom:14px;">
              <span class="pillar-num">${escapeHtml(comm.index)}</span>
              <span>${escapeHtml(comm.tag)}</span>
              <span class="service-badge is-hot">${escapeHtml(comm.badge)}</span>
            </div>
            <h3 class="membership-title">${escapeHtml(comm.title)}</h3>
            <p class="membership-summary">${escapeHtml(comm.summary)}</p>
            <ul class="fit-list membership-perks">
              ${comm.highlights
                .map((h) => `<li><span class="fit-dot"></span><span>${escapeHtml(h)}</span></li>`)
                .join("")}
            </ul>
          </div>

          <div class="membership-aside">
            <div class="membership-price-label">加入方式</div>
            <div class="membership-price" style="font-size:26px;margin-top:8px;">微信 zengZKJ</div>
            <div class="membership-unit">添加请备注「2027AI」</div>
            <p class="membership-note">为了保持群内交流质量，进群前先加个人微信简单打个招呼，说明你目前在做的方向即可。</p>
            <div class="membership-aside-actions">
              <button
                class="btn-solid-primary"
                style="width:100%;justify-content:center;"
                type="button"
                data-copy="${escapeHtml(DATA.meta.wechatId)}"
                data-copy-msg="已复制微信号 zengZKJ，添加请备注「2027AI」"
              >复制微信号 zengZKJ</button>
              <button
                class="chip-btn"
                style="width:100%;justify-content:center;"
                type="button"
                data-copy="${escapeHtml(comm.greetText)}"
                data-copy-msg="已复制入群打招呼文案"
              >复制入群备注文案</button>
            </div>
          </div>
        </article>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我做事的三条底线</h2>
            <span class="section-en">Principles</span>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.collab.principles
            .map(
              (p) => `
                <div class="pillar-card" style="cursor:default;min-height:180px;">
                  <div>
                    <div class="pillar-meta"><span class="pillar-num">${escapeHtml(p.index)}</span></div>
                    <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
                    <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(p.desc)}</p>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="two-col-grid">
          <div class="lab-explore-card">
            <h3 class="pillar-title">适合找我聊</h3>
            <ul class="fit-list">
              ${DATA.collab.fit
                .map((item) => `<li><span class="fit-dot"></span><span>${escapeHtml(item)}</span></li>`)
                .join("")}
            </ul>
          </div>
          <div class="lab-explore-card">
            <h3 class="pillar-title">不太适合</h3>
            <ul class="fit-list">
              ${DATA.collab.notFit
                .map(
                  (item) =>
                    `<li><span class="fit-dot is-muted"></span><span>${escapeHtml(item)}</span></li>`
                )
                .join("")}
            </ul>
          </div>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="section-band">
        <div class="about-grid">
          <div class="about-copy">
            <h1 class="page-hero-title" style="margin-bottom:26px;">${escapeHtml(
              DATA.about.greeting
            )}</h1>
            ${DATA.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          </div>
          <div>${renderPortraitCard(true)}</div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我正在关心的问题</h2>
            <span class="section-en">What I'm curious about.</span>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.about.curiosities
            .map(
              (c, idx) => `
                <article class="lab-explore-card">
                  <div class="pillar-meta"><span class="pillar-num">Q0${idx + 1}</span></div>
                  <h3 class="pillar-title" style="font-size:18px;line-height:1.45;">${escapeHtml(
                    c.title
                  )}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(c.desc)}</p>
                </article>
              `
            )
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">走过的节点</h2>
            <span class="section-en">Timeline</span>
          </div>
        </div>
        <div class="timeline-list">
          ${DATA.about.timeline
            .map(
              (t) => `
                <div class="timeline-row">
                  <div class="timeline-period">${escapeHtml(t.period)}</div>
                  <div>
                    <h3 class="pillar-title" style="margin:0 0 6px;font-size:18px;">${escapeHtml(
                      t.title
                    )}</h3>
                    <p class="pillar-desc" style="margin:0;">${escapeHtml(t.desc)}</p>
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </section>
    `;
  }

  /**
   * 联系我（0 表单、纯静态联系方式 + 一键复制打招呼模板，严格非交互式）
   */
  function renderContact() {
    const douyin = DATA.socials.find((s) => s.id === "douyin");
    const topics = DATA.contact.quickTopics;
    const active = topics[state.selectedTopicIdx] || topics[0];

    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">联系我</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.contact.intro)}</p>
      </section>

      <section class="section-band">
        <div class="contact-grid">
          <div class="contact-panel">
            <div class="pillar-meta" style="margin-bottom:10px;">
              <span class="pillar-num">DIRECT CONTACT</span>
              <span>个人微信直联</span>
            </div>
            <h2 class="lab-tool-name" style="font-size:26px;margin-bottom:10px;">微信号：zengZKJ</h2>
            <p class="slice-body" style="margin:0 0 20px;">
              想聊哪个方向，点下面任意一个标签即可预览并一键复制备注话术，加微信后直接粘贴即可，省去自我介绍成本。
            </p>

            <div class="field-label">选择你想聊的方向：</div>
            <div class="topic-pills" role="tablist" aria-label="快捷备注方向">
              ${topics
                .map(
                  (t, idx) => `
                    <button
                      type="button"
                      class="topic-pill ${idx === state.selectedTopicIdx ? "is-selected" : ""}"
                      data-topic-idx="${idx}"
                    >${escapeHtml(t.label)}</button>
                  `
                )
                .join("")}
            </div>

            <div class="boundary-note" style="margin-bottom:22px;font-size:14px;color:var(--text);">
              ${escapeHtml(active.text)}
            </div>

            <div class="contact-submit-row" style="justify-content:flex-start;">
              <button
                class="btn-solid-primary"
                type="button"
                data-copy="zengZKJ"
                data-copy-msg="已复制微信号：zengZKJ"
              >复制微信号 zengZKJ</button>
              <button
                class="chip-btn"
                type="button"
                data-copy="${escapeHtml(active.text)}"
                data-copy-msg="已复制备注话术，可直接粘贴发送"
              >复制上面这句备注话术</button>
            </div>
          </div>

          <div class="sidebar-stack">
            <div class="sidebar-card">
              <h3>2027 AI 交流群</h3>
              <p>加个人微信 <code>zengZKJ</code>，备注「2027AI」即可拉群，和同频动手派一起交流真实 AI 实践。</p>
              <button
                class="chip-btn"
                type="button"
                data-copy="zengZKJ"
                data-copy-msg="已复制微信号 zengZKJ，添加请备注「2027AI」"
              >复制微信入群</button>
            </div>

            <div class="sidebar-card">
              <h3>公众号 · 谬误u</h3>
              <p>深度复盘、超级 AI 助理架构和实战长文优先发在公众号。后台回复「助理」可领四层架构清单。</p>
              <button class="chip-btn" type="button" data-copy="谬误u" data-copy-msg="已复制公众号名：谬误u">
                复制公众号名「谬误u」
              </button>
            </div>

            <div class="sidebar-card">
              <h3>抖音 · 谬误.AI</h3>
              <p>主力号 <code>80975500070</code>（同步号 <code>.谬误ai</code> / <code>90996048966</code>），真人出镜分享真实踩坑与 AI 实操。</p>
              <div style="display:flex;flex-wrap:wrap;gap:8px;">
                <button class="chip-btn" type="button" data-copy="80975500070" data-copy-msg="已复制抖音号：80975500070">
                  复制抖音号
                </button>
                ${
                  douyin && douyin.url
                    ? `<a class="chip-btn" href="${escapeHtml(
                        douyin.url
                      )}" target="_blank" rel="noopener noreferrer">看代表视频 ↗</a>`
                    : ""
                }
              </div>
            </div>

            <div class="sidebar-card">
              <h3>X (Twitter) · @miuwu2304</h3>
              <p>同步记录短思考、AI 工具实验和出海观察。</p>
              <a class="chip-btn" href="https://x.com/miuwu2304" target="_blank" rel="noopener noreferrer">前往 @miuwu2304 ↗</a>
            </div>
          </div>
        </div>
      </section>

      <section class="section-band is-compact">
        ${renderSocialCards()}
      </section>
    `;
  }

  function openArticle(articleId) {
    const article = DATA.articles.find((a) => a.id === articleId);
    const dialog = document.getElementById("reader-dialog");
    if (!article || !dialog) return;

    document.getElementById("dialog-meta").textContent =
      `${article.category} · ${article.date} · ${article.channel}`;
    document.getElementById("dialog-content").innerHTML = `
      <h2>${escapeHtml(article.title)}</h2>
      ${article.content.map((para) => `<p>${escapeHtml(para)}</p>`).join("")}
      <div class="boundary-note" style="margin-top:24px;">
        更多实战复盘与后续更新同步发布在 公众号「谬误u」、抖音「谬误.AI」与 X。
      </div>
    `;
    dialog.showModal();
  }

  function render() {
    const dialog = document.getElementById("reader-dialog");
    if (dialog && dialog.open) dialog.close();
    const main = document.getElementById("app-main");
    if (!main) return;

    const views = {
      "": renderHome,
      work: renderWork,
      lab: renderLab,
      notes: renderNotes,
      collab: renderCollab,
      about: renderAbout,
      contact: renderContact,
    };

    const fn = views[state.route] || renderHome;
    main.innerHTML = fn();
    renderNavState();

    const titleMap = {
      "": `${DATA.meta.siteTitle} · ${DATA.meta.brand}`,
      work: `项目 · ${DATA.meta.siteTitle}`,
      lab: `实验室 · ${DATA.meta.siteTitle}`,
      notes: `文章 · ${DATA.meta.siteTitle}`,
      collab: `交流与 2027 AI 群 · ${DATA.meta.siteTitle}`,
      about: `关于 · ${DATA.meta.siteTitle}`,
      contact: `联系我 · ${DATA.meta.siteTitle}`,
    };
    document.title = titleMap[state.route] || titleMap[""];

    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    document.querySelectorAll("[data-go]").forEach((el) => {
      el.addEventListener("click", () => navigate(el.dataset.go));
    });

    document.querySelectorAll("[data-slice]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeSlice = el.dataset.slice;
        render();
      });
    });

    document.querySelectorAll("[data-cat]").forEach((el) => {
      el.addEventListener("click", () => {
        state.activeCategory = el.dataset.cat;
        render();
      });
    });

    document.querySelectorAll("[data-article]").forEach((el) => {
      el.addEventListener("click", () => openArticle(el.dataset.article));
    });

    document.querySelectorAll("[data-copy]").forEach((el) => {
      el.addEventListener("click", () =>
        copyText(el.dataset.copy, el.dataset.copyMsg)
      );
    });

    document.querySelectorAll("[data-topic-idx]").forEach((el) => {
      el.addEventListener("click", () => {
        state.selectedTopicIdx = Number(el.dataset.topicIdx) || 0;
        render();
      });
    });
  }

  function initStaticShell() {
    const desktopNav = document.getElementById("desktop-nav");
    const mobileLinks = document.getElementById("mobile-drawer-links");
    if (desktopNav) {
      desktopNav.innerHTML = NAV_ITEMS.map(
        (n) =>
          `<button class="nav-link" type="button" data-nav="${n.id}">${n.label}</button>`
      ).join("");
    }
    if (mobileLinks) {
      mobileLinks.innerHTML = [
        ...NAV_ITEMS,
        { id: "contact", label: "联系我" },
      ]
        .map(
          (n) =>
            `<button class="nav-link" type="button" data-nav="${n.id}">${n.label}</button>`
        )
        .join("");
    }

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.nav));
    });

    document.getElementById("brand-home")?.addEventListener("click", (e) => {
      e.preventDefault();
      navigate("");
    });

    document.getElementById("header-cta")?.addEventListener("click", () => {
      navigate("contact");
    });

    document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
      state.mobileMenuOpen = !state.mobileMenuOpen;
      updateMobileDrawer();
    });

    document.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.addEventListener("click", () => setTheme(btn.dataset.themeBtn));
    });

    const dialog = document.getElementById("reader-dialog");
    if (dialog) {
      document.getElementById("dialog-close")?.addEventListener("click", () => {
        dialog.close();
      });
      dialog.addEventListener("click", (ev) => {
        if (ev.target === dialog) dialog.close();
      });
    }

    document.querySelectorAll("[data-footer-copy]").forEach((el) => {
      el.addEventListener("click", () =>
        copyText(el.dataset.footerCopy, el.dataset.footerMsg)
      );
    });

    window.addEventListener("hashchange", () => {
      state.route = parseRoute();
      render();
    });

    const saved = (() => {
      try {
        return localStorage.getItem("miuwu-site-theme");
      } catch (_) {
        return null;
      }
    })();
    setTheme(saved || "dark");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStaticShell);
  } else {
    initStaticShell();
  }
})();
