/**
 * 谬误与真理（www.miuwuu.cn）· 纯静态渲染与交互引擎（0 表单、支持公安备案纯净开关与完整名片双模式，兼容老 iOS）
 */

(function () {
  var DATA = window.MIUWU_SITE;
  if (!DATA || !DATA.meta) return;

  var isAudit = Boolean(DATA.meta.filingAuditMode);

  var NAV_ITEMS = isAudit
    ? [
        { id: "work", label: "记录" },
        { id: "lab", label: "实验室" },
        { id: "notes", label: "文章" },
        { id: "about", label: "关于" },
      ]
    : [
        { id: "work", label: "项目" },
        { id: "lab", label: "实验室" },
        { id: "notes", label: "文章" },
        { id: "collab", label: "交流" },
        { id: "about", label: "关于" },
      ];

  var VALID_ROUTES = isAudit
    ? ["", "work", "lab", "notes", "about"]
    : ["", "work", "lab", "notes", "collab", "about", "contact"];

  function parseRoute() {
    var raw = (location.hash || "#/").replace(/^#\/?/, "").split("?")[0].trim();
    return VALID_ROUTES.indexOf(raw) !== -1 ? raw : "";
  }

  var state = {
    route: parseRoute(),
    activeSlice: DATA.slices && DATA.slices[0] ? DATA.slices[0].id : "",
    activeCategory: "全部",
    selectedTopicIdx: 0,
    mobileMenuOpen: false,
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.classList.remove("is-show");
    }, 2200);
  }

  function copyText(text, okMsg) {
    if (!text) return;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(
        function () {
          showToast(okMsg || "已复制：" + text);
        },
        function () {
          fallbackCopy(text, okMsg);
        }
      );
      return;
    }
    fallbackCopy(text, okMsg);
  }

  function fallbackCopy(text, okMsg) {
    var box = document.createElement("span");
    box.textContent = text;
    box.style.position = "fixed";
    box.style.opacity = "0";
    box.style.pointerEvents = "none";
    document.body.appendChild(box);
    try {
      var range = document.createRange();
      range.selectNodeContents(box);
      var sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
        document.execCommand("copy");
        sel.removeAllRanges();
      }
    } catch (_) {}
    box.remove();
    showToast(okMsg || "已复制：" + text);
  }

  function setTheme(theme) {
    var t = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = t;
    var metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (metaScheme) metaScheme.content = t;
    try {
      localStorage.setItem("miuwu-site-theme", t);
    } catch (_) {}
    document.querySelectorAll("[data-theme-btn]").forEach(function (btn) {
      var active = btn.dataset.themeBtn === t;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  function navigate(route, opts) {
    var target = VALID_ROUTES.indexOf(route || "") !== -1 ? route || "" : "";
    if (opts && typeof opts.topicIdx === "number") {
      state.selectedTopicIdx = opts.topicIdx;
    }
    var hash = target ? "#/" + target : "#/";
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
    var drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.classList.toggle("is-open", state.mobileMenuOpen);
  }

  function renderNavState() {
    document.querySelectorAll("[data-nav]").forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.nav === state.route);
    });
  }

  function renderHeroAtmosphere() {
    var positions = [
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
    var raysHtml = positions
      .map(function (p) {
        return (
          '<span class="hero-ray" style="left:' +
          p.left +
          ";height:" +
          p.h +
          ";animation-delay:" +
          p.delay +
          ';"></span>'
        );
      })
      .join("");

    return (
      '<div class="hero-atmosphere" aria-hidden="true">' +
      '<div class="hero-glow"></div>' +
      '<div class="hero-rays">' +
      raysHtml +
      "</div>" +
      '<svg class="hero-sparkle" style="top:14%;left:4%;" viewBox="0 0 24 24" fill="currentColor">' +
      '<path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>' +
      "</svg>" +
      '<svg class="hero-sparkle" style="top:64%;left:2.2%;animation-delay:2.2s;" viewBox="0 0 24 24" fill="currentColor">' +
      '<path d="M12 2L13.8 10.2L22 12L13.8 13.8L12 22L10.2 13.8L2 12L10.2 10.2Z"/>' +
      "</svg>" +
      "</div>"
    );
  }

  function renderPortraitCard(compact) {
    var src = DATA.meta.portraitPrimary;
    return (
      '<div class="portrait-frame" ' +
      (compact ? 'style="max-width:340px;"' : "") +
      ">" +
      '<svg class="portrait-star" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
      '<path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8Z"/>' +
      "</svg>" +
      '<div class="portrait-media">' +
      '<img src="' +
      escapeHtml(src) +
      '" alt="' +
      escapeHtml(DATA.meta.name) +
      '" />' +
      "</div>" +
      '<div class="portrait-caption-bar">' +
      "<span>" +
      escapeHtml(DATA.meta.portraitCaption) +
      "</span>" +
      '<span style="font-family:var(--font-mono);font-size:11.5px;">' +
      escapeHtml(DATA.meta.portraitSubcaption) +
      "</span>" +
      "</div>" +
      "</div>"
    );
  }

  function renderSliceVisual(type) {
    if (type === "brain") {
      return `
        <div class="diagram-header">
          <span>电脑里的总文件夹</span>
          <span>分 3 层放好</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node is-highlight">
            <strong>第 1 层 · 长期原则 & 目录地图</strong>
            <span>打开先读</span>
          </div>
          <div class="diagram-node">
            <strong>第 2 层 · 各个课题的笔记与总结</strong>
            <span>随手记下</span>
          </div>
          <div class="diagram-node">
            <strong>第 3 层 · 本地快照随时可回退</strong>
            <span>一秒恢复</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>资料清清楚楚</span>
          <span>越攒越顺手</span>
        </div>
      `;
    }
    if (type === "studyloop") {
      return `
        <div class="diagram-header">
          <span>日常学习小循环</span>
          <span>每次记三行</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>挑今天重复碰到的 1 件小麻烦</strong>
            <span>不贪多</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>动手试一个简单办法 → 看实际效果</strong>
            <span>当天验证</span>
          </div>
          <div class="diagram-node">
            <strong>合上电脑前记下 3 行断点笔记</strong>
            <span>下次秒接上</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>试完就记 · 错了就改</span>
          <span>日积月累</span>
        </div>
      `;
    }
    if (type === "pipeline") {
      return `
        <div class="diagram-header">
          <span>简单好用的 AI 流水线</span>
          <span>两天看真数据</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>翻真实反馈 → 找大家真烦的事</strong>
            <span>不靠瞎猜</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>晚上 AI 整理初稿 → 自己先查错漏</strong>
            <span>自动干完</span>
          </div>
          <div class="diagram-node">
            <strong>白天人工把关 → 两天后看效果微调</strong>
            <span>越改越准</span>
          </div>
        </div>
        <div class="diagram-header">
          <span>一点一点试出来</span>
          <span>真实复盘</span>
        </div>
      `;
    }
    if (type === "munger") {
      return `
        <div class="diagram-header">
          <span>遇事想清楚的 4 步</span>
          <span>简单管用</span>
        </div>
        <div class="diagram-body">
          <div class="diagram-node">
            <strong>第 1 步 · 先分清真假</strong>
            <span>别靠瞎猜</span>
          </div>
          <div class="diagram-node">
            <strong>第 2 步 · 看清关键条件</strong>
            <span>找真重点</span>
          </div>
          <div class="diagram-node is-highlight">
            <strong>第 3 步 · 反过来挑自己毛病</strong>
            <span>防踩大坑</span>
          </div>
          <div class="diagram-node">
            <strong>第 4 步 · 先迈一小步试试</strong>
            <span>错了能退</span>
          </div>
        </div>
      `;
    }
    return `
      <div class="diagram-header">
        <span>苹果电脑极简提词器</span>
        <span>当晚就做好</span>
      </div>
      <div class="diagram-body">
        <div class="diagram-node is-highlight">
          <strong>紧贴摄像头 · 全文和关键词秒切</strong>
          <span>按快捷键</span>
        </div>
        <div class="diagram-node">
          <strong>跟画面错开摆 · 眼神自然不乱飘</strong>
          <span>干净省心</span>
        </div>
        <div class="diagram-node">
          <strong>自己嫌麻烦 → 当晚就做出能用版</strong>
          <span>先自己用顺</span>
        </div>
      </div>
      <div class="diagram-header">
        <span>有小麻烦就自己造工具</span>
        <span>小工具实验室</span>
      </div>
    `;
  }

  function renderSocialCards() {
    if (isAudit || !DATA.socials || !DATA.socials.length) return "";
    return `
      <div class="social-cards-grid">
        ${DATA.socials
          .map(function (s) {
            var openBtn = s.url
              ? '<a class="chip-btn" href="' +
                escapeHtml(s.url) +
                '" target="_blank" rel="noopener noreferrer">前往查看 ↗</a>'
              : "";
            var copyBtn = s.copyValue
              ? '<button class="chip-btn" type="button" data-copy="' +
                escapeHtml(s.copyValue) +
                '" data-copy-msg="已复制' +
                escapeHtml(s.platform) +
                "：" +
                escapeHtml(s.copyValue) +
                '">' +
                escapeHtml(s.copyLabel) +
                "</button>"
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
                      ? '<div class="social-handle" style="margin-top:2px;">' +
                        escapeHtml(s.subHandle) +
                        "</div>"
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

  function renderHomeCollabAndSocial() {
    if (isAudit || !DATA.collab) {
      var banner = DATA.auditBanner || {
        title: "慢慢读书，动手做小工具，把想明白的事记下来。",
        desc: "这里放着我平时记下的学习心得、桌面小实验和读书随笔，点开任意一篇文章就能直接读完。",
        ctaText: "读读我写的随笔",
        route: "notes",
      };
      return `
        <section class="section-band is-compact">
          <div class="cta-banner">
            <div>
              <h2>${escapeHtml(banner.title)}</h2>
              <p>${escapeHtml(banner.desc)}</p>
            </div>
            <div class="btn-pill-group">
              <button class="btn-pill-outline" type="button" data-go="${escapeHtml(
                banner.route || "notes"
              )}">${escapeHtml(banner.ctaText)}</button>
              <button class="btn-circle-icon" type="button" data-go="${escapeHtml(
                banner.route || "notes"
              )}" aria-label="前往文章页">→</button>
            </div>
          </div>
        </section>
      `;
    }

    var comm = DATA.collab.community;
    var wx = DATA.meta.wechatId || "";
    var collabTitle = DATA.collab.homeTitle || "能帮上忙的事";
    var collabSub =
      DATA.collab.homeSub ||
      "把我亲手试过、真管用的几套办法整理在这里，欢迎交流。";
    var socialSub =
      DATA.socialSectionSub ||
      "欢迎通过下面这些渠道看到我的日常记录与更新。";
    var ctaTitle =
      (DATA.homeCta && DATA.homeCta.title) || "有意思的事，欢迎找我聊聊。";
    var ctaDesc =
      (DATA.homeCta && DATA.homeCta.desc) ||
      "如果你也在折腾个人 AI 助理或实用小工具，欢迎随时交流。";

    return `
      <section class="section-band">
        <div class="section-head">
          <div>
            <div class="section-title-wrap">
              <h2 class="section-title">${escapeHtml(collabTitle)}</h2>
            </div>
            <p class="section-sub">${escapeHtml(collabSub)}</p>
          </div>
          <button class="section-action" type="button" data-go="collab">看详细说明 →</button>
        </div>

        <div class="two-col-grid">
          ${DATA.collab.services
            .map(function (s) {
              return `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <span class="pillar-num">${escapeHtml(s.index)}</span>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(
                s.badge
              )}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.metaNote)}</span>
                    ${
                      wx
                        ? '<button class="service-link-btn" type="button" data-copy="' +
                          escapeHtml(wx) +
                          '" data-copy-msg="已复制：' +
                          escapeHtml(wx) +
                          "（请备注：" +
                          escapeHtml(s.title) +
                          '）">复制联系方式细聊 →</button>'
                        : ""
                    }
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>

        ${
          comm
            ? `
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
              ${
                wx
                  ? '<button class="btn-solid-primary" type="button" data-copy="' +
                    escapeHtml(wx) +
                    '" data-copy-msg="已复制：' +
                    escapeHtml(wx) +
                    '">复制联系方式</button>'
                  : ""
              }
              <button class="chip-btn" type="button" data-go="collab">看交流详情</button>
            </div>
            <span class="membership-unit">${escapeHtml(comm.joinHint)}</span>
          </div>
        </div>
        `
            : ""
        }
      </section>

      ${
        DATA.socials && DATA.socials.length
          ? `
      <section class="section-band is-compact">
        <div class="section-head">
          <div>
            <h2 class="section-title">在这些地方能找到我</h2>
            <p class="section-sub">${escapeHtml(socialSub)}</p>
          </div>
          <button class="section-action" type="button" data-go="contact">看全部联系方式 →</button>
        </div>
        ${renderSocialCards()}
      </section>
      `
          : ""
      }

      <section class="section-band is-compact">
        <div class="cta-banner">
          <div>
            <h2>${escapeHtml(ctaTitle)}</h2>
            <p>${escapeHtml(ctaDesc)}</p>
          </div>
          <div class="btn-pill-group">
            ${
              wx
                ? '<button class="btn-pill-outline" type="button" data-copy="' +
                  escapeHtml(wx) +
                  '" data-copy-msg="已复制：' +
                  escapeHtml(wx) +
                  '">复制 ' +
                  escapeHtml(wx) +
                  "</button>"
                : '<button class="btn-pill-outline" type="button" data-go="contact">联系我</button>'
            }
            <button class="btn-circle-icon" type="button" data-go="contact" aria-label="前往联系页">→</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderHome() {
    var activeSliceObj =
      DATA.slices.find(function (s) {
        return s.id === state.activeSlice;
      }) || DATA.slices[0];
    var pillarsHeading = DATA.pillarsSectionTitle || "我在做的三件事";
    var exploringHeading = DATA.exploringSectionTitle || "最近在琢磨的事";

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
              ${DATA.hero.paragraphs
                .map(function (p) {
                  return "<p>" + escapeHtml(p) + "</p>";
                })
                .join("")}
            </div>
            <div class="hero-actions">
              <div class="btn-pill-group">
                <button class="btn-pill-outline" type="button" data-go="work">
                  ${escapeHtml(DATA.hero.primaryCta)}
                </button>
                <button class="btn-circle-icon" type="button" data-go="work" aria-label="查看记录">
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

        <div class="metrics-strip" aria-label="记录概览">
          ${DATA.hero.metrics
            .map(function (m) {
              return `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">${escapeHtml(pillarsHeading)}</h2>
          </div>
          <button class="section-action" type="button" data-go="about">关于我 →</button>
        </div>

        <div class="pillars-grid">
          ${DATA.pillars
            .map(function (p) {
              return `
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
              `;
            })
            .join("")}
        </div>

        <div class="exploring-block">
          <div class="section-head" style="margin-bottom:18px;">
            <div class="section-title-wrap">
              <h2 class="section-title" style="font-size:1.45rem;">${escapeHtml(
                exploringHeading
              )}</h2>
            </div>
            <button class="section-action" type="button" data-go="lab">进实验室看看 ↗</button>
          </div>
          <div class="exploring-list">
            ${DATA.exploring
              .map(function (item) {
                return `
                  <button class="exploring-row" type="button" data-go="${escapeHtml(item.route)}">
                    <span class="exploring-name" style="font-family:var(--font-sans);font-weight:500;">${escapeHtml(
                      item.name
                    )}</span>
                    <span class="exploring-summary">${escapeHtml(item.summary)}</span>
                    <span class="exploring-arrow">↗</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div>
            <h2 class="section-title">我平时怎么做、怎么想</h2>
            <p class="section-sub">挑了 4 个真实的日常片段，点下面的标签切换着看，都是平时记下的大白话。</p>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="记录与思考切片切换">
            ${DATA.slices
              .map(function (s) {
                return `
                  <button
                    class="tab-btn ${s.id === activeSliceObj.id ? "is-active" : ""}"
                    role="tab"
                    aria-selected="${s.id === activeSliceObj.id}"
                    type="button"
                    data-slice="${escapeHtml(s.id)}"
                  >${escapeHtml(s.tab)}</button>
                `;
              })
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
                ? '<button class="slice-link" type="button" data-article="' +
                  escapeHtml(activeSliceObj.articleId) +
                  '">' +
                  escapeHtml(activeSliceObj.ctaText) +
                  " ↗</button>"
                : '<button class="slice-link" type="button" data-go="' +
                  escapeHtml(activeSliceObj.route || "work") +
                  '">' +
                  escapeHtml(activeSliceObj.ctaText) +
                  " ↗</button>"
            }
          </div>
        </div>
      </section>

      ${renderHomeCollabAndSocial()}
    `;
  }

  function renderWork() {
    var workTitle = DATA.workHeroTitle || "我现在在做的事";
    var workDesc =
      DATA.workIntro ||
      "这里记录我日常持续投入时间整理和打磨的四件事。";
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">${escapeHtml(workTitle)}</h1>
        <p class="page-hero-desc">${escapeHtml(workDesc)}</p>
        <div class="metrics-strip" style="margin-top:32px;">
          ${DATA.hero.metrics
            .map(function (m) {
              return `
                <div class="metric-cell">
                  <span class="metric-value">${escapeHtml(m.value)}</span>
                  <span class="metric-label">${escapeHtml(m.label)}</span>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="work-detail-stack">
          ${DATA.projects
            .map(function (p) {
              return `
                <article class="work-detail-card">
                  <div class="lab-tool-head">
                    <div>
                      <div class="pillar-meta" style="margin-bottom:8px;">
                        <span class="pillar-num">${escapeHtml(p.index)}</span>
                        <span>${escapeHtml(p.role)}</span>
                      </div>
                      <h2 class="lab-tool-name" style="font-size:25px;">${escapeHtml(p.name)}</h2>
                    </div>
                    <span class="social-badge">${escapeHtml(p.status)} · ${escapeHtml(
                p.metric
              )}</span>
                  </div>
                  <p class="slice-body" style="margin-top:12px;">${escapeHtml(
                    p.details.background
                  )}</p>
                  <ul class="work-bullets">
                    ${p.details.approach
                      .map(function (line) {
                        return "<li>" + escapeHtml(line) + "</li>";
                      })
                      .join("")}
                  </ul>
                  <div class="boundary-note">${escapeHtml(p.details.boundary)}</div>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderLab() {
    var exploringHeading = DATA.exploringSectionTitle || "最近在琢磨的 3 件事";
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">我的 AI 小实验</h1>
        <p class="page-hero-desc">
          平时看书、记笔记遇到小麻烦时，顺手做出来的小工具和创意小实验。有的我已经天天在用，有的还在边用边改。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">${escapeHtml(exploringHeading)}</h2>
          </div>
        </div>
        <div class="lab-explore-grid">
          ${DATA.exploring
            .map(function (e, idx) {
              return `
                <article class="lab-explore-card">
                  <div class="pillar-meta" style="justify-content:space-between;">
                    <span class="pillar-num">0${idx + 1}</span>
                    <span>${escapeHtml(e.label)}</span>
                  </div>
                  <h3 class="pillar-title" style="font-size:18px;">${escapeHtml(e.name)}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(e.detail)}</p>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我自己做出来的小工具</h2>
          </div>
        </div>
        <div class="lab-tool-stack">
          ${DATA.labTools
            .map(function (t) {
              return `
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
                      .map(function (c) {
                        return `
                          <div class="lab-cap-box">
                            <h4>${escapeHtml(c.title)}</h4>
                            <p>${escapeHtml(c.text)}</p>
                          </div>
                        `;
                      })
                      .join("")}
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderNotes() {
    var catSet = ["全部"];
    DATA.articles.forEach(function (a) {
      if (catSet.indexOf(a.category) === -1) catSet.push(a.category);
    });
    var featured = DATA.articles.filter(function (a) {
      return a.featured;
    });
    var filtered =
      state.activeCategory === "全部"
        ? DATA.articles
        : DATA.articles.filter(function (a) {
            return a.category === state.activeCategory;
          });

    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">我写的文章和随笔</h1>
        <p class="page-hero-desc">
          写的都是平时怎么整理笔记、怎么想清楚问题，还有折腾工具时踩过的真实小坑。点任意一篇就能直接在这里读完。
        </p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">最推荐先看这 3 篇</h2>
          </div>
          <span class="section-en">点卡片就能直接读</span>
        </div>
        <div class="featured-articles-grid">
          ${featured
            .map(function (a) {
              return `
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
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">全部记录</h2>
          </div>
          <div class="tabs-bar" role="tablist" aria-label="文章分类筛选">
            ${catSet
              .map(function (c) {
                return `
                  <button
                    class="tab-btn ${state.activeCategory === c ? "is-active" : ""}"
                    type="button"
                    data-cat="${escapeHtml(c)}"
                  >${escapeHtml(c)}</button>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="article-list">
          ${filtered
            .map(function (a) {
              return `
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
              `;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderCollab() {
    if (isAudit || !DATA.collab) return renderAbout();
    var comm = DATA.collab.community;
    var wx = DATA.meta.wechatId || "";
    var pageTitle = DATA.collab.pageTitle || "交流与同行";
    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">${escapeHtml(pageTitle)}</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.collab.intro)}</p>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">可以一起聊、一起搭的事</h2>
          </div>
          ${
            wx
              ? '<button class="section-action" type="button" data-copy="' +
                escapeHtml(wx) +
                '" data-copy-msg="已复制：' +
                escapeHtml(wx) +
                '">复制 ' +
                escapeHtml(wx) +
                " →</button>"
              : ""
          }
        </div>

        <div class="two-col-grid">
          ${DATA.collab.services
            .map(function (s) {
              return `
                <article class="service-card ${s.highlight ? "is-featured" : ""}">
                  <div>
                    <div class="service-top">
                      <div class="pillar-meta" style="margin-bottom:0;">
                        <span class="pillar-num">${escapeHtml(s.index)}</span>
                        <span>${escapeHtml(s.tag)}</span>
                      </div>
                      <span class="service-badge ${s.highlight ? "is-hot" : ""}">${escapeHtml(
                s.badge
              )}</span>
                    </div>
                    <h3 class="service-title">${escapeHtml(s.title)}</h3>
                    <p class="service-summary">${escapeHtml(s.summary)}</p>
                    <ul class="service-bullets">
                      ${s.deliverables
                        .map(function (d) {
                          return "<li>" + escapeHtml(d) + "</li>";
                        })
                        .join("")}
                    </ul>
                  </div>
                  <div class="service-footer">
                    <span class="service-meta-line">${escapeHtml(s.metaNote)}</span>
                    <div class="service-actions">
                      ${
                        wx
                          ? '<button class="btn-solid-primary service-cta-sm" type="button" data-copy="' +
                            escapeHtml(wx) +
                            '" data-copy-msg="已复制：' +
                            escapeHtml(wx) +
                            '">复制 ' +
                            escapeHtml(wx) +
                            " 聊一聊</button>"
                          : ""
                      }
                      ${
                        s.greetText
                          ? '<button class="chip-btn" type="button" data-copy="' +
                            escapeHtml(s.greetText) +
                            '" data-copy-msg="已复制打招呼备注文案">复制备注话术</button>'
                          : ""
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>

      ${
        comm
          ? `
      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">${escapeHtml(comm.title)}</h2>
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
                .map(function (h) {
                  return '<li><span class="fit-dot"></span><span>' + escapeHtml(h) + "</span></li>";
                })
                .join("")}
            </ul>
          </div>

          <div class="membership-aside">
            <div class="membership-price-label">加入方式</div>
            <div class="membership-price" style="font-size:26px;margin-top:8px;">${escapeHtml(
              wx
            )}</div>
            <div class="membership-unit">${escapeHtml(comm.joinHint)}</div>
            <div class="membership-aside-actions" style="margin-top:16px;">
              ${
                wx
                  ? '<button class="btn-solid-primary" style="width:100%;justify-content:center;" type="button" data-copy="' +
                    escapeHtml(wx) +
                    '" data-copy-msg="已复制：' +
                    escapeHtml(wx) +
                    '">复制 ' +
                    escapeHtml(wx) +
                    "</button>"
                  : ""
              }
              ${
                comm.greetText
                  ? '<button class="chip-btn" style="width:100%;justify-content:center;" type="button" data-copy="' +
                    escapeHtml(comm.greetText) +
                    '" data-copy-msg="已复制打招呼文案">复制备注文案</button>'
                  : ""
              }
            </div>
          </div>
        </article>
      </section>
      `
          : ""
      }

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我做事的三条底线</h2>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.collab.principles
            .map(function (p) {
              return `
                <div class="pillar-card" style="cursor:default;min-height:180px;">
                  <div>
                    <div class="pillar-meta"><span class="pillar-num">${escapeHtml(p.index)}</span></div>
                    <h3 class="pillar-title">${escapeHtml(p.title)}</h3>
                    <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(p.desc)}</p>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="two-col-grid">
          <div class="lab-explore-card">
            <h3 class="pillar-title">适合找我聊</h3>
            <ul class="fit-list">
              ${DATA.collab.fit
                .map(function (item) {
                  return (
                    '<li><span class="fit-dot"></span><span>' + escapeHtml(item) + "</span></li>"
                  );
                })
                .join("")}
            </ul>
          </div>
          <div class="lab-explore-card">
            <h3 class="pillar-title">不太适合</h3>
            <ul class="fit-list">
              ${DATA.collab.notFit
                .map(function (item) {
                  return (
                    '<li><span class="fit-dot is-muted"></span><span>' +
                    escapeHtml(item) +
                    "</span></li>"
                  );
                })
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
            ${DATA.about.paragraphs
              .map(function (p) {
                return "<p>" + escapeHtml(p) + "</p>";
              })
              .join("")}
          </div>
          <div>${renderPortraitCard(true)}</div>
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">我一直很好奇的 3 个问题</h2>
          </div>
        </div>
        <div class="pillars-grid">
          ${DATA.about.curiosities
            .map(function (c, idx) {
              return `
                <article class="lab-explore-card">
                  <div class="pillar-meta"><span class="pillar-num">Q0${idx + 1}</span></div>
                  <h3 class="pillar-title" style="font-size:18px;line-height:1.45;">${escapeHtml(
                    c.title
                  )}</h3>
                  <p class="pillar-desc" style="margin-bottom:0;">${escapeHtml(c.desc)}</p>
                </article>
              `;
            })
            .join("")}
        </div>
      </section>

      <section class="section-band">
        <div class="section-head">
          <div class="section-title-wrap">
            <h2 class="section-title">这几年走过来的路</h2>
          </div>
        </div>
        <div class="timeline-list">
          ${DATA.about.timeline
            .map(function (t) {
              return `
                <div class="timeline-row">
                  <div class="timeline-period">${escapeHtml(t.period)}</div>
                  <div>
                    <h3 class="pillar-title" style="margin:0 0 6px;font-size:18px;">${escapeHtml(
                      t.title
                    )}</h3>
                    <p class="pillar-desc" style="margin:0;">${escapeHtml(t.desc)}</p>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      </section>
    `;
  }

  function renderContact() {
    if (isAudit || !DATA.contact) return renderAbout();
    var wx = DATA.meta.wechatId || "";
    var topics = DATA.contact.quickTopics || [];
    var active = topics[state.selectedTopicIdx] || topics[0] || { label: "", text: "" };

    return `
      <section class="section-band is-compact">
        <h1 class="page-hero-title">联系我</h1>
        <p class="page-hero-desc">${escapeHtml(DATA.contact.intro)}</p>
      </section>

      <section class="section-band">
        <div class="contact-grid">
          <div class="contact-panel">
            <div class="pillar-meta" style="margin-bottom:10px;">
              <span class="pillar-num">直接联系</span>
              <span>最方便找到我</span>
            </div>
            <h2 class="lab-tool-name" style="font-size:26px;margin-bottom:10px;">${escapeHtml(
              wx
            )}</h2>
            <p class="slice-body" style="margin:0 0 20px;">
              想聊哪件事，直接点下面对应的按钮，就能一键复制好打招呼的话，粘进去就行，不用纠结怎么开头。
            </p>

            <div class="field-label">选一个你想聊的事：</div>
            <div class="topic-pills" role="tablist" aria-label="快捷备注方向">
              ${topics
                .map(function (t, idx) {
                  return `
                    <button
                      type="button"
                      class="topic-pill ${idx === state.selectedTopicIdx ? "is-selected" : ""}"
                      data-topic-idx="${idx}"
                    >${escapeHtml(t.label)}</button>
                  `;
                })
                .join("")}
            </div>

            <div class="boundary-note" style="margin-bottom:22px;font-size:14px;color:var(--text);">
              ${escapeHtml(active.text)}
            </div>

            <div class="contact-submit-row" style="justify-content:flex-start;">
              ${
                wx
                  ? '<button class="btn-solid-primary" type="button" data-copy="' +
                    escapeHtml(wx) +
                    '" data-copy-msg="已复制：' +
                    escapeHtml(wx) +
                    '">复制 ' +
                    escapeHtml(wx) +
                    "</button>"
                  : ""
              }
              ${
                active.text
                  ? '<button class="chip-btn" type="button" data-copy="' +
                    escapeHtml(active.text) +
                    '" data-copy-msg="已复制备注话术">复制上面这句备注话术</button>'
                  : ""
              }
            </div>
          </div>

          <div class="sidebar-stack">
            ${(DATA.socials || [])
              .map(function (s) {
                return `
                  <div class="sidebar-card">
                    <h3>${escapeHtml(s.platform)} · ${escapeHtml(s.name)}</h3>
                    <p>${escapeHtml(s.desc)}</p>
                    <div style="display:flex;flex-wrap:wrap;gap:8px;">
                      ${
                        s.copyValue
                          ? '<button class="chip-btn" type="button" data-copy="' +
                            escapeHtml(s.copyValue) +
                            '" data-copy-msg="已复制：' +
                            escapeHtml(s.copyValue) +
                            '">' +
                            escapeHtml(s.copyLabel) +
                            "</button>"
                          : ""
                      }
                      ${
                        s.url
                          ? '<a class="chip-btn" href="' +
                            escapeHtml(s.url) +
                            '" target="_blank" rel="noopener noreferrer">前往查看 ↗</a>'
                          : ""
                      }
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </section>

      <section class="section-band is-compact">
        ${renderSocialCards()}
      </section>
    `;
  }

  function ensureFallbackBackdrop() {
    var bd = document.getElementById("dialog-fallback-backdrop");
    if (!bd) {
      bd = document.createElement("div");
      bd.id = "dialog-fallback-backdrop";
      bd.className = "dialog-fallback-backdrop";
      bd.addEventListener("click", closeDialog);
      document.body.appendChild(bd);
    }
    return bd;
  }

  function closeDialog() {
    var dialog = document.getElementById("reader-dialog");
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    }
    dialog.classList.remove("is-fallback-open");
    var bd = document.getElementById("dialog-fallback-backdrop");
    if (bd) bd.classList.remove("is-open");
  }

  function openArticle(articleId) {
    var article = DATA.articles.find(function (a) {
      return a.id === articleId;
    });
    var dialog = document.getElementById("reader-dialog");
    if (!article || !dialog) return;

    var footerNote =
      DATA.meta.articleFooterNote ||
      "本文收录于「" + DATA.meta.siteTitle + "」。";

    document.getElementById("dialog-meta").textContent =
      article.category + " · " + article.date + " · " + article.channel;
    document.getElementById("dialog-content").innerHTML =
      "<h2>" +
      escapeHtml(article.title) +
      "</h2>" +
      article.content
        .map(function (para) {
          return "<p>" + escapeHtml(para) + "</p>";
        })
        .join("") +
      '<div class="boundary-note" style="margin-top:24px;">' +
      escapeHtml(footerNote) +
      "</div>";

    if (typeof dialog.showModal === "function") {
      try {
        dialog.showModal();
        return;
      } catch (_) {}
    }
    ensureFallbackBackdrop().classList.add("is-open");
    dialog.classList.add("is-fallback-open");
  }

  function render() {
    closeDialog();
    var main = document.getElementById("app-main");
    if (!main) return;

    var views = {
      "": renderHome,
      work: renderWork,
      lab: renderLab,
      notes: renderNotes,
      collab: renderCollab,
      about: renderAbout,
      contact: renderContact,
    };

    var fn = views[state.route] || renderHome;
    main.innerHTML = fn();
    renderNavState();

    var homeTitle = isAudit
      ? DATA.meta.siteTitle
      : DATA.meta.siteTitle + " · " + DATA.meta.brand;
    var workLabel = isAudit ? "学习记录" : "项目";
    var titleMap = {
      "": homeTitle,
      work: workLabel + " · " + DATA.meta.siteTitle,
      lab: "实验室 · " + DATA.meta.siteTitle,
      notes: "文章 · " + DATA.meta.siteTitle,
      collab: "交流 · " + DATA.meta.siteTitle,
      about: "关于 · " + DATA.meta.siteTitle,
      contact: "联系我 · " + DATA.meta.siteTitle,
    };
    document.title = titleMap[state.route] || titleMap[""];

    bindDynamicEvents();
  }

  function bindDynamicEvents() {
    document.querySelectorAll("[data-go]").forEach(function (el) {
      el.addEventListener("click", function () {
        navigate(el.dataset.go);
      });
    });

    document.querySelectorAll("[data-slice]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.activeSlice = el.dataset.slice;
        render();
      });
    });

    document.querySelectorAll("[data-cat]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.activeCategory = el.dataset.cat;
        render();
      });
    });

    document.querySelectorAll("[data-article]").forEach(function (el) {
      el.addEventListener("click", function () {
        openArticle(el.dataset.article);
      });
    });

    document.querySelectorAll("[data-copy]").forEach(function (el) {
      el.addEventListener("click", function () {
        copyText(el.dataset.copy, el.dataset.copyMsg);
      });
    });

    document.querySelectorAll("[data-topic-idx]").forEach(function (el) {
      el.addEventListener("click", function () {
        state.selectedTopicIdx = Number(el.dataset.topicIdx) || 0;
        render();
      });
    });
  }

  function renderFooterShell() {
    var copyYear = document.getElementById("footer-copy-year");
    if (copyYear) {
      copyYear.textContent =
        "© 2026–2027 " + (isAudit ? DATA.meta.siteTitle : DATA.meta.brand);
    }

    var mpsSlot = document.getElementById("footer-mps-slot");
    if (mpsSlot) {
      if (DATA.meta.mpsBeian) {
        var code =
          DATA.meta.mpsCode ||
          String(DATA.meta.mpsBeian).replace(/\D+/g, "");
        var href = code
          ? "https://beian.mps.gov.cn/#/query/webSearch?code=" + encodeURIComponent(code)
          : "https://beian.mps.gov.cn/";
        mpsSlot.innerHTML =
          '<a href="' +
          escapeHtml(href) +
          '" target="_blank" rel="noopener noreferrer" style="text-decoration: underline; text-underline-offset: 3px;">' +
          escapeHtml(DATA.meta.mpsBeian) +
          "</a>";
      } else {
        mpsSlot.innerHTML = "";
      }
    }

    var footerLinks = document.getElementById("footer-links");
    if (!footerLinks) return;
    if (isAudit) {
      footerLinks.innerHTML =
        '<a href="#/">首页</a>' +
        '<a href="#/work">记录</a>' +
        '<a href="#/lab">实验室</a>' +
        '<a href="#/notes">文章</a>' +
        '<a href="#/about">关于</a>';
      return;
    }

    var items = ['<a href="./llms.txt" target="_blank" rel="noopener">llms.txt</a>'];
    (DATA.socials || []).forEach(function (s) {
      if (s.url && s.handle && s.handle.charAt(0) === "@") {
        items.push(
          '<a href="' +
            escapeHtml(s.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            escapeHtml(s.platform) +
            " · " +
            escapeHtml(s.handle) +
            " ↗</a>"
        );
      } else if (s.copyValue) {
        items.push(
          '<button type="button" data-footer-copy="' +
            escapeHtml(s.copyValue) +
            '" data-footer-msg="已复制' +
            escapeHtml(s.platform) +
            "：" +
            escapeHtml(s.copyValue) +
            '">' +
            escapeHtml(s.platform) +
            " · " +
            escapeHtml(s.name) +
            "</button>"
        );
      }
    });
    footerLinks.innerHTML = items.join("");
  }

  function initStaticShell() {
    var desktopNav = document.getElementById("desktop-nav");
    var mobileLinks = document.getElementById("mobile-drawer-links");
    if (desktopNav) {
      desktopNav.innerHTML = NAV_ITEMS.map(function (n) {
        return (
          '<button class="nav-link" type="button" data-nav="' +
          n.id +
          '">' +
          n.label +
          "</button>"
        );
      }).join("");
    }
    if (mobileLinks) {
      var mItems = isAudit
        ? NAV_ITEMS
        : NAV_ITEMS.concat([{ id: "contact", label: "联系我" }]);
      mobileLinks.innerHTML = mItems
        .map(function (n) {
          return (
            '<button class="nav-link" type="button" data-nav="' +
            n.id +
            '">' +
            n.label +
            "</button>"
          );
        })
        .join("");
    }

    document.querySelectorAll("[data-nav]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        navigate(btn.dataset.nav);
      });
    });

    var brandHome = document.getElementById("brand-home");
    if (brandHome) {
      brandHome.textContent = isAudit ? DATA.meta.siteTitle : DATA.meta.brand;
      brandHome.addEventListener("click", function (e) {
        e.preventDefault();
        navigate("");
      });
    }

    var headerCta = document.getElementById("header-cta");
    if (headerCta) {
      headerCta.textContent = isAudit ? "读随笔" : "联系我";
      headerCta.addEventListener("click", function () {
        navigate(isAudit ? "notes" : "contact");
      });
    }

    var mobileMenuBtn = document.getElementById("mobile-menu-btn");
    if (mobileMenuBtn) {
      mobileMenuBtn.addEventListener("click", function () {
        state.mobileMenuOpen = !state.mobileMenuOpen;
        updateMobileDrawer();
      });
    }

    document.querySelectorAll("[data-theme-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTheme(btn.dataset.themeBtn);
      });
    });

    var dialog = document.getElementById("reader-dialog");
    if (dialog) {
      var dialogClose = document.getElementById("dialog-close");
      if (dialogClose) {
        dialogClose.addEventListener("click", closeDialog);
      }
      dialog.addEventListener("click", function (ev) {
        if (ev.target === dialog) closeDialog();
      });
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") closeDialog();
      });
    }

    renderFooterShell();

    document.querySelectorAll("[data-footer-copy]").forEach(function (el) {
      el.addEventListener("click", function () {
        copyText(el.dataset.footerCopy, el.dataset.footerMsg);
      });
    });

    window.addEventListener("hashchange", function () {
      state.route = parseRoute();
      render();
    });

    var saved = null;
    try {
      saved = localStorage.getItem("miuwu-site-theme");
    } catch (_) {}
    setTheme(saved || "dark");
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initStaticShell);
  } else {
    initStaticShell();
  }
})();
