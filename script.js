document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const siteHeader = document.getElementById("site-header");
  const scrollProgress = document.getElementById("scroll-progress");
  const cursorGlow = document.getElementById("cursor-glow");
  const tabFlash = document.getElementById("tab-transition-flash");
  const themeToggle = document.getElementById("theme-toggle");
  const mobileToggle = document.getElementById("mobile-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const navMenuWrapper = document.getElementById("nav-menu-wrapper");
  const navPillIndicator = document.getElementById("nav-pill-indicator");
  const navPillHover = document.getElementById("nav-pill-hover");
  const navLinks = document.querySelectorAll(".nav-link");
  const mobileNavLinks = document.querySelectorAll(".mobile-nav-link");
  const dockItems = document.querySelectorAll(".dock-item");
  const navTriggers = document.querySelectorAll(".nav-trigger");
  const sections = document.querySelectorAll(".section-watch");
  const backToTopBtn = document.getElementById("back-to-top");
  const typingOutput = document.getElementById("typing-output");
  const runCodeBtn = document.getElementById("run-code-btn");
  const copyCodeBtn = document.getElementById("copy-code-btn");
  const consoleOutput = document.getElementById("console-output");
  const consoleStatus = document.getElementById("console-status");
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast-notification");
  const toastMsg = document.getElementById("toast-message");

  let toastTimer = null;
  let manualNavLock = false;
  let manualNavTimer = null;
  let activeSectionId = "home";

  function showToast(message) {
    if (!toastEl || !toastMsg) return;
    toastMsg.textContent = message;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  const savedTheme = localStorage.getItem("phuvinh_theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    htmlEl.setAttribute("data-theme", savedTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const currentTheme = htmlEl.getAttribute("data-theme") === "light" ? "light" : "dark";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";
      htmlEl.setAttribute("data-theme", nextTheme);
      localStorage.setItem("phuvinh_theme", nextTheme);
      showToast(nextTheme === "dark" ? "Đã bật giao diện Dark Mode" : "Đã bật giao diện Light Mode");
    });
  }

  function updateNavIndicator(targetLink) {
    if (!navPillIndicator || !navMenuWrapper || !targetLink) return;
    const wrapperRect = navMenuWrapper.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (wrapperRect.width === 0 || linkRect.width === 0) return;
    const offsetLeft = linkRect.left - wrapperRect.left;
    navPillIndicator.style.width = `${linkRect.width}px`;
    navPillIndicator.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
  }

  function syncActiveNavPill() {
    const currentActive = document.querySelector(`.nav-link[data-section="${activeSectionId}"]`) || document.querySelector(".nav-link.active");
    if (currentActive) {
      updateNavIndicator(currentActive);
    }
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      if (!navPillHover || !navMenuWrapper) return;
      const wrapperRect = navMenuWrapper.getBoundingClientRect();
      const linkRect = link.getBoundingClientRect();
      const offsetLeft = linkRect.left - wrapperRect.left;
      navPillHover.style.width = `${linkRect.width}px`;
      navPillHover.style.transform = `translate3d(${offsetLeft}px, 0, 0)`;
      navPillHover.style.opacity = "1";
    });
  });

  if (navMenuWrapper && navPillHover) {
    navMenuWrapper.addEventListener("mouseleave", () => {
      navPillHover.style.opacity = "0";
    });
  }

  function setActiveSection(id) {
    activeSectionId = id;
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("data-section") === id;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        updateNavIndicator(link);
      }
    });
    mobileNavLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-section") === id);
    });
    dockItems.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("data-section") === id);
    });
  }

  function closeMobileDrawer() {
    if (!mobileToggle || !mobileDrawer) return;
    mobileToggle.classList.remove("open");
    mobileDrawer.classList.remove("open");
    mobileToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.setAttribute("aria-hidden", "true");
  }

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.toggle("open");
      mobileToggle.classList.toggle("open", isOpen);
      mobileToggle.setAttribute("aria-expanded", String(isOpen));
      mobileDrawer.setAttribute("aria-hidden", String(!isOpen));
    });

    document.addEventListener("click", (event) => {
      if (siteHeader && !siteHeader.contains(event.target) && mobileDrawer.classList.contains("open")) {
        closeMobileDrawer();
      }
    });
  }

  function triggerSectionTransition(targetId) {
    const targetSection = document.getElementById(targetId);
    if (!targetSection) return;

    manualNavLock = true;
    if (manualNavTimer) clearTimeout(manualNavTimer);
    setActiveSection(targetId);
    closeMobileDrawer();

    if (tabFlash) {
      tabFlash.classList.add("active");
      setTimeout(() => {
        tabFlash.classList.remove("active");
      }, 360);
    }

    sections.forEach((sec) => sec.classList.remove("section-focus-pulse"));
    void targetSection.offsetWidth;
    targetSection.classList.add("section-focus-pulse");

    targetSection.scrollIntoView({ behavior: "smooth", block: "start" });

    manualNavTimer = setTimeout(() => {
      manualNavLock = false;
    }, 820);
  }

  navTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      const targetId = trigger.getAttribute("data-target") || trigger.getAttribute("data-section");
      if (targetId && document.getElementById(targetId)) {
        event.preventDefault();
        triggerSectionTransition(targetId);
      }
    });
  });

  function createRipple(event, button) {
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    const size = Math.max(rect.width, rect.height);
    const x = (event.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
    const y = (event.clientY || rect.top + rect.height / 2) - rect.top - size / 2;

    ripple.className = "ripple-effect";
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    button.appendChild(ripple);
    setTimeout(() => {
      ripple.remove();
    }, 560);
  }

  document.querySelectorAll(".ripple-btn").forEach((btn) => {
    btn.addEventListener("pointerdown", (event) => {
      createRipple(event, btn);
    });
  });

  const canHoverDesktop = window.matchMedia("(hover: hover) and (min-width: 992px)").matches;
  if (canHoverDesktop) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (event) => {
        const rect = btn.getBoundingClientRect();
        const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.18;
        const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.18;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }

  const terminalTabs = document.querySelectorAll(".terminal-tab");
  const codePanels = document.querySelectorAll(".code-panel");
  let activeCodeTab = "profile";

  const codeSnippets = {
    profile: {
      cmd: "$ node phuVinh.js",
      text: `const phuVinh = {
  name: "Đoàn Hà Phú Vinh",
  role: "Sinh viên CNTT",
  major: "Công nghệ thông tin",
  passion: ["Coding", "Web", "Tech"],
  stack: ["HTML5", "CSS3", "JavaScript", "C++"],
  goal: "Trở thành lập trình viên giỏi",
  keepLearning() { return true; }
};
console.log(phuVinh.goal);`,
      outputs: [
        '> "Trở thành lập trình viên giỏi" [Status: 200 OK]',
        '> Stack loaded: ["HTML5", "CSS3", "JavaScript", "C++"]',
        '> phuVinh.keepLearning() => true (100% Passion)'
      ]
    },
    cpp: {
      cmd: "$ g++ -std=c++20 core.cpp -o core && ./core",
      text: `#include <iostream>
#include <string>
class DeveloperIT {
  public:
  std::string fullName = "Đoàn Hà Phú Vinh";
  std::string focus = "Algorithm & Web Dev";
  void buildFuture() {
    std::cout << "Clean Code & High Performance!";
  }
};`,
      outputs: [
        '> Clean Code & High Performance! [0ms, 0 Errors]',
        '> Memory check: Optimal • C++20 x64 Verified',
        '> StudentIT::solveAlgorithm() => Completed!'
      ]
    },
    json: {
      cmd: "$ cat goal.json | jq .target",
      text: `{
  "profile": "Đoàn Hà Phú Vinh",
  "department": "Công nghệ thông tin (CNTT)",
  "status": "Available for Learning & Projects",
  "mindset": ["100% Đam mê", "24/7 Học hỏi"],
  "deployment": "GitHub Pages Ready",
  "target": "Trở thành lập trình viên giỏi"
}`,
      outputs: [
        '> "Trở thành lập trình viên giỏi" [JSON Valid]',
        '> Deployment Target: GitHub Pages Ready',
        '> Mindset: ["100% Đam mê", "24/7 Học hỏi"]'
      ]
    }
  };

  let runCounter = 0;

  function renderConsoleOutput(tabKey, runIdx) {
    if (!consoleOutput) return;
    const bundle = codeSnippets[tabKey] || codeSnippets.profile;
    const outText = bundle.outputs[runIdx % bundle.outputs.length];
    consoleOutput.classList.remove("console-flash");
    void consoleOutput.offsetWidth;
    consoleOutput.classList.add("console-flash");
    consoleOutput.innerHTML = `<span class="console-prompt">${bundle.cmd}</span><span class="console-result">${outText}</span>`;
    if (consoleStatus) {
      consoleStatus.textContent = `ACTIVE • ${tabKey.toUpperCase()}`;
    }
  }

  terminalTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const targetTab = tab.getAttribute("data-code-tab") || "profile";
      if (targetTab === activeCodeTab) return;
      activeCodeTab = targetTab;
      runCounter = 0;

      terminalTabs.forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle("active", isCurrent);
        t.setAttribute("aria-selected", String(isCurrent));
      });

      codePanels.forEach((panel) => {
        const isMatch = panel.getAttribute("data-panel") === targetTab;
        panel.classList.toggle("active", isMatch);
      });

      renderConsoleOutput(targetTab, 0);
    });
  });

  if (runCodeBtn) {
    runCodeBtn.addEventListener("click", () => {
      runCounter += 1;
      renderConsoleOutput(activeCodeTab, runCounter);
      showToast(`Đã chạy tab ${activeCodeTab.toUpperCase()}!`);
    });
  }

  function setupSlidingFilterTabs(barId, sliderId, btnAttr, cardSelector, cardAttr) {
    const bar = document.getElementById(barId);
    const slider = document.getElementById(sliderId);
    if (!bar || !slider) return;

    const buttons = bar.querySelectorAll(`[${btnAttr}]`);
    const cards = document.querySelectorAll(cardSelector);

    function moveSlider(activeBtn) {
      if (!activeBtn) return;
      const barRect = bar.getBoundingClientRect();
      const btnRect = activeBtn.getBoundingClientRect();
      if (barRect.width === 0) return;
      const left = btnRect.left - barRect.left + bar.scrollLeft;
      slider.style.width = `${btnRect.width}px`;
      slider.style.transform = `translate3d(${left}px, 0, 0)`;
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filterVal = btn.getAttribute(btnAttr) || "all";

        buttons.forEach((b) => {
          const isCurrent = b === btn;
          b.classList.toggle("active", isCurrent);
          b.setAttribute("aria-selected", String(isCurrent));
        });

        moveSlider(btn);

        let staggerIndex = 0;
        cards.forEach((card) => {
          const cat = card.getAttribute(cardAttr);
          const shouldShow = filterVal === "all" || cat === filterVal;
          card.classList.remove("card-tab-enter");

          if (shouldShow) {
            card.classList.remove("card-hidden");
            void card.offsetWidth;
            card.style.animationDelay = `${staggerIndex * 55}ms`;
            card.classList.add("card-tab-enter");
            staggerIndex += 1;

            const skillBar = card.querySelector(".skill-bar");
            if (skillBar) {
              skillBar.style.width = "0%";
              setTimeout(() => {
                skillBar.style.width = skillBar.getAttribute("data-width") || "85%";
              }, 60);
            }
          } else {
            card.classList.add("card-hidden");
          }
        });
      });
    });

    const initialActive = bar.querySelector(".filter-tab-btn.active") || buttons[0];
    setTimeout(() => moveSlider(initialActive), 60);
    window.addEventListener("resize", () => {
      const current = bar.querySelector(".filter-tab-btn.active") || buttons[0];
      moveSlider(current);
    });
  }

  setupSlidingFilterTabs(
    "skills-filter-bar",
    "skills-pill-slider",
    "data-skill-filter",
    "#skills-grid .skill-card",
    "data-skill-cat"
  );

  setupSlidingFilterTabs(
    "projects-filter-bar",
    "projects-pill-slider",
    "data-project-filter",
    "#projects-grid .project-card",
    "data-project-cat"
  );

  function updateScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (scrollProgress) {
      scrollProgress.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    if (siteHeader) {
      siteHeader.classList.toggle("scrolled", scrollTop > 30);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollTop > 420);
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", () => {
    syncActiveNavPill();
  });

  updateScrollState();
  setTimeout(syncActiveNavPill, 50);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncActiveNavPill);
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      triggerSectionTransition("home");
    });
  }

  const phrases = [
    "Sinh viên Công nghệ thông tin",
    "Đam mê Công nghệ & Lập trình",
    "Xây dựng sản phẩm Web & Phần mềm",
    "Hướng tới Lập trình viên chuyên nghiệp"
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function runTypingLoop() {
    if (!typingOutput) return;
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex = Math.max(0, charIndex - 1);
    } else {
      charIndex = Math.min(currentPhrase.length, charIndex + 1);
    }

    typingOutput.textContent = currentPhrase.substring(0, charIndex);

    let delay = isDeleting ? 35 : 70;

    if (!isDeleting && charIndex === currentPhrase.length) {
      delay = 1850;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 340;
    }

    setTimeout(runTypingLoop, delay);
  }

  setTimeout(runTypingLoop, 1000);

  if (cursorGlow && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("mousemove", (event) => {
      cursorGlow.style.opacity = "1";
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      cursorGlow.style.opacity = "0";
    });
  }

  const interactiveCards = document.querySelectorAll("[data-spotlight]");

  interactiveCards.forEach((card) => {
    card.addEventListener("mousemove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);

      if (canHoverDesktop && card.hasAttribute("data-tilt")) {
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -3.8;
        const rotateY = ((x - centerX) / centerX) * 3.8;
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -3px, 0)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  const revealItems = document.querySelectorAll(".reveal-item");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = Number(el.getAttribute("data-delay") || 0);
          setTimeout(() => {
            el.classList.add("revealed");
            const skillBars = el.querySelectorAll(".skill-bar");
            skillBars.forEach((bar) => {
              const targetWidth = bar.getAttribute("data-width") || "0%";
              bar.style.width = targetWidth;
            });
          }, delay);
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  revealItems.forEach((item) => revealObserver.observe(item));

  const sectionObserver = new IntersectionObserver(
    (entries) => {
      if (manualNavLock) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    },
    { rootMargin: "-32% 0px -55% 0px", threshold: 0.02 }
  );

  sections.forEach((section) => sectionObserver.observe(section));

  async function copyTextToClipboard(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
      }
      showToast(successMsg);
    } catch {
      showToast("Đã sao chép!");
    }
  }

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", () => {
      const currentBundle = codeSnippets[activeCodeTab] || codeSnippets.profile;
      copyTextToClipboard(currentBundle.text, `Đã sao chép mã nguồn (${activeCodeTab.toUpperCase()})!`);
    });
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", () => {
      const email = copyEmailBtn.getAttribute("data-email") || "doanhaphuvinh.it@gmail.com";
      copyTextToClipboard(email, "Đã sao chép!");
    });
  }

  const canvas = document.getElementById("particle-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let particles = [];
    const mouse = { x: null, y: null, radius: 130 };

    window.addEventListener("mousemove", (event) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
    }, { passive: true });

    window.addEventListener("mouseout", () => {
      mouse.x = null;
      mouse.y = null;
    });

    function createParticles() {
      particles = [];
      const count = Math.min(50, Math.floor((width * height) / 26000));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.42,
          vy: (Math.random() - 0.5) * 0.42,
          size: Math.random() * 1.8 + 0.8
        });
      }
    }

    window.addEventListener("resize", () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      createParticles();
    });

    createParticles();

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      const dotColor = isLight ? "rgba(59, 130, 246, 0.34)" : "rgba(6, 182, 212, 0.44)";

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = dotColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.hypot(dx, dy);

          if (dist < 120) {
            const alpha = (1 - dist / 120) * (isLight ? 0.13 : 0.17);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(59, 130, 246, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }

        if (mouse.x !== null && mouse.y !== null) {
          const mdx = p.x - mouse.x;
          const mdy = p.y - mouse.y;
          const mDist = Math.hypot(mdx, mdy);
          if (mDist < mouse.radius) {
            const mAlpha = (1 - mDist / mouse.radius) * 0.32;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.strokeStyle = `rgba(6, 182, 212, ${mAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(animateParticles);
    }

    animateParticles();
  }
});
