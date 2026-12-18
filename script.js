/* ==========================================================================
   CSA30203 E-Portfolio — Interactive Logic
   Wan Khairul Hakim bin Wan Kaswadi · Aspiring SOC Analyst
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colorSchemeMedia = window.matchMedia('(prefers-color-scheme: dark)');

  /* ------------------------------------------------------------------------
     1. Two-State Dark / Light Mode Toggle (Modern Web Guidance)
     ------------------------------------------------------------------------ */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeToggleBtn = document.getElementById('themeToggle');

  const getSystemScheme = () => (colorSchemeMedia.matches ? 'dark' : 'light');

  const getRenderedScheme = () => {
    const content = metaScheme?.content || 'light dark';
    if (content === 'light' || content === 'dark') return content;
    return getSystemScheme();
  };

  const applyMetaScheme = (value) => {
    if (metaScheme) {
      metaScheme.content = value;
    }
  };

  if (themeToggleBtn && metaScheme) {
    themeToggleBtn.addEventListener('click', () => {
      const current = getRenderedScheme();
      const target = current === 'dark' ? 'light' : 'dark';
      const system = getSystemScheme();

      if (target === system) {
        try {
          localStorage.removeItem('color-scheme');
        } catch {
          // Storage blocked — apply for current session anyway
        }
        applyMetaScheme('light dark');
      } else {
        try {
          localStorage.setItem('color-scheme', target);
        } catch {
          // Storage blocked — apply for current session anyway
        }
        applyMetaScheme(target);
      }
    });

    // Keep multiple tabs synchronized
    window.addEventListener('storage', (event) => {
      if (event.key !== 'color-scheme') return;
      const next = event.newValue === 'light' || event.newValue === 'dark'
        ? event.newValue
        : 'light dark';
      applyMetaScheme(next);
    });
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Indicator Fallback (when scroll-timeline unsupported)
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('scroll-progress');
  if (progressBar && !CSS.supports('animation-timeline', 'scroll()')) {
    const updateProgress = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();
  }

  /* ------------------------------------------------------------------------
     3. Header Scroll State, Scroll-to-Top Button & Mobile Drawer
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const menuBtn = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');

  const handleScrollChrome = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (scrollTopBtn) scrollTopBtn.classList.toggle('is-visible', y > 520);
  };

  window.addEventListener('scroll', handleScrollChrome, { passive: true });
  handleScrollChrome();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  const setDrawerOpen = (open) => {
    if (!menuBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  };

  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 1060 && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Active Section Scroll-Spy
     ------------------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('.desktop-nav a, .mobile-drawer a'));
  const observedSections = Array.from(document.querySelectorAll('main section[id]'));

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const setActiveNav = (id) => {
      navLinks.forEach((link) => {
        const matches = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', matches);
        if (matches) {
          link.setAttribute('aria-current', 'true');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    };

    const spy = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveNav(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: [0.05, 0.2, 0.45] }
    );

    observedSections.forEach((sec) => spy.observe(sec));
  }

  /* ------------------------------------------------------------------------
     5. Subtle Ambient Telemetry Network Canvas (Hero)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('telemetryCanvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const hero = canvas.closest('.hero');
    if (ctx && hero) {
      let width = 0;
      let height = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let rafId = null;
      const nodes = [];
      const nodeCount = 26;

      const resize = () => {
        width = hero.clientWidth;
        height = hero.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      const seedNodes = () => {
        nodes.length = 0;
        for (let i = 0; i < nodeCount; i += 1) {
          nodes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.28,
            vy: (Math.random() - 0.5) * 0.28,
            r: 1.4 + Math.random() * 1.8,
          });
        }
      };

      const draw = () => {
        const isDark = getRenderedScheme() === 'dark';
        const dotColor = isDark ? 'rgba(34, 211, 238, 0.45)' : 'rgba(2, 132, 199, 0.34)';
        const lineRgb = isDark ? '34, 211, 238' : '2, 132, 199';

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          for (let j = i + 1; j < nodes.length; j += 1) {
            const m = nodes[j];
            const dx = n.x - m.x;
            const dy = n.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 155) {
              const alpha = (1 - dist / 155) * (isDark ? 0.16 : 0.11);
              ctx.strokeStyle = `rgba(${lineRgb}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = dotColor;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = window.requestAnimationFrame(draw);
      };

      resize();
      seedNodes();
      draw();

      window.addEventListener('resize', () => {
        resize();
        nodes.forEach((n) => {
          n.x = Math.min(width, Math.max(0, n.x));
          n.y = Math.min(height, Math.max(0, n.y));
        });
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!document.hidden && !rafId) {
          draw();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Accessible Career Exploration Tabs (Modern Web Guidance)
     ------------------------------------------------------------------------ */
  const tabRoot = document.getElementById('careerTabs');
  if (tabRoot) {
    const tabs = Array.from(tabRoot.querySelectorAll('[role="tab"]'));
    const panels = Array.from(tabRoot.querySelectorAll('[role="tabpanel"]'));

    const selectTab = (targetTab, shouldFocus = false) => {
      tabs.forEach((tab, idx) => {
        const isSelected = tab === targetTab;
        tab.setAttribute('aria-selected', String(isSelected));
        tab.setAttribute('tabindex', isSelected ? '0' : '-1');

        const panel = panels[idx];
        if (panel) {
          if (isSelected) {
            panel.removeAttribute('hidden');
            panel.setAttribute('tabindex', '0');
          } else {
            panel.hidden = 'until-found';
            panel.removeAttribute('tabindex');
          }
        }
      });

      targetTab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (shouldFocus) targetTab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab, false));

      tab.addEventListener('keydown', (event) => {
        let nextIndex = null;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = tabs.length - 1;

        if (nextIndex !== null) {
          event.preventDefault();
          selectTab(tabs[nextIndex], true);
        }
      });
    });

    // Sync active tab when browser Find-in-Page matches a hidden="until-found" panel
    panels.forEach((panel, index) => {
      panel.addEventListener('beforematch', () => {
        if (tabs[index]) selectTab(tabs[index], false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Filter Pills: Skills Gap Matrix & Evidence Gallery
     ------------------------------------------------------------------------ */
  const setupFilterGroup = ({ pillSelector, attrName, itemSelector, countElId, label }) => {
    const pills = Array.from(document.querySelectorAll(pillSelector));
    const items = Array.from(document.querySelectorAll(itemSelector));
    const countEl = document.getElementById(countElId);
    if (!pills.length || !items.length) return;

    const applyFilter = (filter) => {
      let visibleCount = 0;
      items.forEach((item) => {
        const categories = (item.dataset.category || '').split(/\s+/);
        const show = filter === 'all' || categories.includes(filter);
        item.hidden = !show;
        if (show) visibleCount += 1;
      });

      pills.forEach((p) => {
        const value = p.getAttribute(attrName) || 'all';
        p.setAttribute('aria-pressed', String(value === filter));
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleCount} of ${items.length} ${label}`;
      }
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => applyFilter(pill.getAttribute(attrName) || 'all'));
    });

    applyFilter('all');
  };

  setupFilterGroup({
    pillSelector: '[data-skills-filter]',
    attrName: 'data-skills-filter',
    itemSelector: '#skillsGapTable tbody tr',
    countElId: 'skillsFilterCount',
    label: 'competencies',
  });

  setupFilterGroup({
    pillSelector: '[data-evidence-filter]',
    attrName: 'data-evidence-filter',
    itemSelector: '.evidence-card',
    countElId: 'evidenceFilterCount',
    label: 'items',
  });

  /* ------------------------------------------------------------------------
     8. Graceful Image Fallback Detection (Portrait + Evidence Cards)
     ------------------------------------------------------------------------ */
  const markImageState = (img, container) => {
    if (!container) return;
    const isLoaded = img.complete && img.naturalWidth > 0;
    container.classList.toggle('is-missing', !isLoaded);
  };

  document.querySelectorAll('.portrait-frame img, .evidence-media img').forEach((img) => {
    const container = img.closest('.portrait-frame, .evidence-media');
    img.addEventListener('load', () => markImageState(img, container));
    img.addEventListener('error', () => {
      if (container) container.classList.add('is-missing');
    });
    if (img.complete) {
      markImageState(img, container);
    }
  });

  /* ------------------------------------------------------------------------
     9. Accessible Native Lightbox <dialog> (Modern Web Guidance)
     ------------------------------------------------------------------------ */
  const dialog = document.getElementById('evidenceDialog');
  const dialogTitle = document.getElementById('dialogTitle');
  const dialogImg = document.getElementById('dialogImg');
  const dialogMissing = document.getElementById('dialogMissing');
  const dialogFilename = document.getElementById('dialogFilename');
  const dialogCaption = document.getElementById('dialogCaption');
  const dialogPdfLink = document.getElementById('dialogPdfLink');

  const openLightbox = (card) => {
    if (!dialog || !dialogTitle || !dialogImg || !dialogCaption) return;
    const media = card.querySelector('.evidence-media');
    const img = card.querySelector('.evidence-media img');
    const title = card.dataset.title || card.querySelector('h3')?.textContent || 'Evidence Preview';
    const caption = card.dataset.caption || card.querySelector('.evidence-body p')?.textContent || '';
    const file = card.dataset.file || img?.getAttribute('src') || 'assets/file.jpg';
    const pdf = card.dataset.pdf || '';
    const missing = media?.classList.contains('is-missing') || !img || img.naturalWidth === 0;

    dialogTitle.textContent = title;
    dialogCaption.textContent = caption;

    if (dialogPdfLink) {
      if (pdf) {
        dialogPdfLink.href = pdf;
        dialogPdfLink.hidden = false;
      } else {
        dialogPdfLink.hidden = true;
        dialogPdfLink.removeAttribute('href');
      }
    }

    if (missing) {
      dialogImg.hidden = true;
      dialogImg.removeAttribute('src');
      if (dialogFilename) dialogFilename.textContent = file;
      if (dialogMissing) dialogMissing.classList.add('is-visible');
    } else {
      dialogImg.hidden = false;
      dialogImg.src = img.currentSrc || img.src;
      dialogImg.alt = img.alt || title;
      if (dialogMissing) dialogMissing.classList.remove('is-visible');
    }

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  if (dialog) {
    // Mandatory Safari / legacy fallback for closedby="any"
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent = (
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width
        );
        if (!isDialogContent) dialog.close();
      });
    }

    document.querySelectorAll('[data-open-evidence]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const card = trigger.closest('.evidence-card');
        if (card) openLightbox(card);
      });
    });

    document.querySelectorAll('.evidence-media').forEach((media) => {
      media.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          const card = media.closest('.evidence-card');
          if (card) openLightbox(card);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. Inline Citation Click -> Smooth Scroll + Highlight Reference
     ------------------------------------------------------------------------ */
  let highlightTimer = null;
  document.querySelectorAll('a.cite[href^="#ref-"]').forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').slice(1);
      const refEl = document.getElementById(targetId);
      if (!refEl) return;

      document.querySelectorAll('.ref-item.is-highlighted').forEach((el) => {
        el.classList.remove('is-highlighted');
      });

      window.clearTimeout(highlightTimer);
      refEl.classList.add('is-highlighted');
      highlightTimer = window.setTimeout(() => {
        refEl.classList.remove('is-highlighted');
      }, 2600);
    });
  });

  /* ------------------------------------------------------------------------
     11. Scroll Reveal Animations
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if (revealEls.length > 0) {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );
      revealEls.forEach((el) => revealObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     12. Print / Save PDF Button & Copy-Email Toast
     ------------------------------------------------------------------------ */
  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  const toast = document.getElementById('toast');
  let toastTimer = null;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2400);
  };

  document.querySelectorAll('[data-copy-email]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = btn.getAttribute('data-copy-email') || '';
      if (!email) return;
      try {
        await navigator.clipboard.writeText(email);
        showToast(`Copied: ${email}`);
      } catch {
        // Fallback selection copy
        const area = document.createElement('textarea');
        area.value = email;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        area.remove();
        showToast(`Copied: ${email}`);
      }
    });
  });

  /* ------------------------------------------------------------------------
     13. Mouse-Tracking Spotlight Sheen (Hover-Capable Desktop Pointers)
     ------------------------------------------------------------------------ */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReducedMotion) {
    document.querySelectorAll('.card--interactive').forEach((card) => {
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     14. Animated Metric Counters (Hero & Evidence KPIs)
     ------------------------------------------------------------------------ */
  const counterEls = Array.from(document.querySelectorAll('[data-count-to]'));
  if (counterEls.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const animateCounter = (el) => {
      const target = parseFloat(el.dataset.countTo || '0');
      const decimals = parseInt(el.dataset.decimals || '0', 10);
      const pad = parseInt(el.dataset.pad || '0', 10);
      const duration = 850;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        const formatted = decimals > 0
          ? value.toFixed(decimals)
          : String(Math.round(value)).padStart(pad, '0');
        el.textContent = formatted;
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      };
      window.requestAnimationFrame(tick);
    };

    const counterObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counterEls.forEach((el) => counterObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     15. Interactive Mini SOC Alert Triage Sandbox (Section 04)
     ------------------------------------------------------------------------ */
  const triageAlerts = {
    'alert-1042': {
      title: 'Outbound Beaconing & High-Entropy DNS',
      mitre: 'MITRE ATT&CK · T1071.004',
      src: '10.14.2.38 (WK-FIN-09)',
      dst: '185.220.101.xx:443 / DNS',
      rule: 'Firewall + DNS Proxy Log',
      log: [
        '2026-12-18T02:14:01Z DNS_QRY src=10.14.2.38 qname=a9f4c82d7e11b.cdn-update-check[.]top type=TXT',
        '2026-12-18T02:15:01Z DNS_QRY src=10.14.2.38 qname=b7d3e91a0c44f.cdn-update-check[.]top type=TXT',
        '2026-12-18T02:16:02Z TLS_OUT src=10.14.2.38 dst=185.220.101.42:443 bytes=14280 ja3=e7d705a3286e',
        '2026-12-18T02:17:02Z IDS_ALT sig="ET MALWARE Possible C2 Beacon Interval (60s)" sev=HIGH',
      ].join('\n'),
      badge: 'True Positive — Escalate & Isolate',
      badgeClass: 'pill pill--rose',
      summary: 'Regular 60-second outbound intervals combined with high-entropy TXT DNS subdomains strongly match C2 beaconing / DNS tunneling behavior from a finance workstation.',
      steps: [
        'Isolate host WK-FIN-09 (10.14.2.38) via EDR while keeping memory artifacts intact.',
        'Block domain cdn-update-check[.]top and IP 185.220.101.42 at DNS sinkhole & perimeter firewall.',
        'Pull process tree & scheduled tasks, document IoCs, and escalate to Tier-2 Incident Response.',
      ],
    },
    'alert-1048': {
      title: 'Internal SSH Brute-Force Attempt',
      mitre: 'MITRE ATT&CK · T1110.001',
      src: '10.14.8.19 (LAB-VM-04)',
      dst: '10.14.1.10 (SRV-LNX-02):22',
      rule: 'Linux auth.log + SIEM Correlation',
      log: [
        'Dec 18 02:21:08 srv-lnx-02 sshd[4821]: Failed password for invalid user admin from 10.14.8.19 port 51204',
        'Dec 18 02:21:11 srv-lnx-02 sshd[4829]: Failed password for root from 10.14.8.19 port 51218',
        'Dec 18 02:21:14 srv-lnx-02 sshd[4836]: Failed password for deploy from 10.14.8.19 port 51232',
        'Dec 18 02:21:55 srv-lnx-02 SIEM_CORR: 47 failed attempts / 60s · 0 accepted sessions',
      ].join('\n'),
      badge: 'True Positive — Block & Investigate',
      badgeClass: 'pill pill--amber',
      summary: '47 failed SSH logins across multiple usernames within one minute indicate automated password guessing or lateral reconnaissance originating from internal host LAB-VM-04.',
      steps: [
        'Confirm zero successful logins on srv-lnx-02 and verify whether LAB-VM-04 is running an unauthorized scan.',
        'Apply temporary rate-limiting / block rule between 10.14.8.19 and management SSH port 22.',
        'Notify the VM owner, review host logs for compromise, and enforce SSH key-only authentication.',
      ],
    },
    'alert-1053': {
      title: 'Large Outbound TLS Backup Spike',
      mitre: 'MITRE ATT&CK · T1041 (Review)',
      src: '10.14.0.5 (SRV-BKP-01)',
      dst: 'backup.cloud.internal:443',
      rule: 'NetFlow Anomaly Detector',
      log: [
        '2026-12-18T03:00:04Z FLOW_START src=10.14.0.5 dst=10.20.4.12:443 proto=TCP app=rsync-tls',
        '2026-12-18T03:04:19Z FLOW_VOL   bytes_out=4512908800 duration=255s avg=141Mbps',
        '2026-12-18T03:04:20Z CMDB_MATCH asset=SRV-BKP-01 role=NightlySnapshot window="03:00-03:30 MYT"',
        '2026-12-18T03:04:21Z DLP_CHECK  status=CLEAN cert_pin=VERIFIED',
      ].join('\n'),
      badge: 'False Positive — Verified Change Window',
      badgeClass: 'pill pill--emerald',
      summary: 'Volume exceeded the baseline threshold, but source host, destination endpoint, TLS certificate pin, and 03:00 MYT timestamp match the approved nightly backup job.',
      steps: [
        'Verify destination FQDN and certificate match the authorized internal backup target.',
        'Close alert as Benign / Expected with ticket note citing the CMDB nightly snapshot window.',
        'Recommend tuning the NetFlow rule exception for SRV-BKP-01 during 03:00–03:30 MYT to cut noise.',
      ],
    },
  };

  const triageDemo = document.getElementById('socTriageDemo');
  if (triageDemo) {
    const queueBtns = Array.from(triageDemo.querySelectorAll('[data-alert-id]'));
    const runBtn = document.getElementById('runTriageBtn');
    const titleEl = document.getElementById('triageTitle');
    const mitreEl = document.getElementById('triageMitre');
    const srcEl = document.getElementById('triageSrc');
    const dstEl = document.getElementById('triageDst');
    const ruleEl = document.getElementById('triageRule');
    const logEl = document.getElementById('triageLog');
    const verdictBox = document.getElementById('triageVerdict');
    const badgeEl = document.getElementById('triageBadge');
    const summaryEl = document.getElementById('triageSummary');
    const stepsEl = document.getElementById('triageSteps');

    let currentAlertId = 'alert-1042';

    const renderAlert = (id) => {
      const data = triageAlerts[id];
      if (!data) return;
      currentAlertId = id;
      queueBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.alertId === id)));
      if (titleEl) titleEl.textContent = data.title;
      if (mitreEl) mitreEl.textContent = data.mitre;
      if (srcEl) srcEl.textContent = data.src;
      if (dstEl) dstEl.textContent = data.dst;
      if (ruleEl) ruleEl.textContent = data.rule;
      if (logEl) logEl.textContent = data.log;
      if (verdictBox) verdictBox.hidden = true;
    };

    queueBtns.forEach((btn) => {
      btn.addEventListener('click', () => renderAlert(btn.dataset.alertId));
    });

    if (runBtn && verdictBox) {
      runBtn.addEventListener('click', () => {
        const data = triageAlerts[currentAlertId];
        if (!data) return;
        if (badgeEl) {
          badgeEl.className = data.badgeClass;
          badgeEl.textContent = data.badge;
        }
        if (summaryEl) summaryEl.textContent = data.summary;
        if (stepsEl) {
          stepsEl.innerHTML = '';
          data.steps.forEach((step) => {
            const li = document.createElement('li');
            li.textContent = step;
            stepsEl.appendChild(li);
          });
        }
        verdictBox.hidden = false;
      });
    }

    renderAlert('alert-1042');
  }

  /* ------------------------------------------------------------------------
     16. Interactive 6-Axis SVG Competency Radar Chart (Section 06)
     ------------------------------------------------------------------------ */
  const radarData = {
    networking: {
      title: 'Computer Networking Fundamentals',
      badge: 'Strength',
      badgeClass: 'pill pill--emerald',
      cur: '90%',
      tgt: '88%',
      note: 'Backed by UniSZA core coursework and the NetworkPro Bootcamp (Oct 2026). Next focus: maintaining sharpness on live traffic captures and VLAN attack detection.',
    },
    cyber: {
      title: 'Cybersecurity & Web Fundamentals',
      badge: 'Strength',
      badgeClass: 'pill pill--emerald',
      cur: '90%',
      tgt: '85%',
      note: 'Strong grounding in CIA triad, OWASP Top 10, cryptography, SQL/PHP, and firewall concepts—evidenced by consecutive Dean’s List awards. Next step: CompTIA Security+ prep.',
    },
    os: {
      title: 'OS & CLI Administration',
      badge: 'Intermediate',
      badgeClass: 'pill pill--accent',
      cur: '62%',
      tgt: '85%',
      note: 'Comfortable with Ubuntu/Kali, Event Viewer, PowerShell, and AD basics. Next focus: Sysmon event IDs, Kerberos authentication trails, and Linux auth.log hunting.',
    },
    scripting: {
      title: 'Programming & Security Scripting',
      badge: 'Intermediate',
      badgeClass: 'pill pill--accent',
      cur: '62%',
      tgt: '78%',
      note: 'Experienced with Python, C++, Java, and Bash from CS Diploma & Degree modules. Next focus: Python scripts parsing logs and enriching IoCs via VirusTotal/AbuseIPDB APIs.',
    },
    cloud: {
      title: 'Cloud Telemetry, Docker & Git',
      badge: 'Growth Gap',
      badgeClass: 'pill pill--amber',
      cur: '30%',
      tgt: '72%',
      note: 'Early stage in VirtualBox/VMware, Docker, AWS/Azure logs, and GitHub documentation. Next focus: publish version-controlled lab docs and KQL/CloudTrail notes.',
    },
    siem: {
      title: 'Enterprise SIEM & Incident Response',
      badge: 'Priority Gap',
      badgeClass: 'pill pill--rose',
      cur: '22%',
      tgt: '90%',
      note: 'My #1 competency gap: no production exposure yet to Splunk SPL, Microsoft Sentinel KQL, or Wazuh rules. Closing first via TryHackMe SOC L1 + Wazuh Home Lab (Jan–May 2027).',
    },
  };

  const radarSvg = document.getElementById('competencyRadar');
  if (radarSvg) {
    const dots = Array.from(radarSvg.querySelectorAll('[data-radar-axis]'));
    const axisBtns = Array.from(document.querySelectorAll('[data-radar-btn]'));
    const fTitle = document.getElementById('radarFocusTitle');
    const fBadge = document.getElementById('radarFocusBadge');
    const fCur = document.getElementById('radarFocusCur');
    const fTgt = document.getElementById('radarFocusTgt');
    const fNote = document.getElementById('radarFocusNote');

    const selectAxis = (key) => {
      const info = radarData[key];
      if (!info) return;
      dots.forEach((d) => d.classList.toggle('is-selected', d.dataset.radarAxis === key));
      axisBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.radarBtn === key)));
      if (fTitle) fTitle.textContent = info.title;
      if (fBadge) {
        fBadge.className = info.badgeClass;
        fBadge.textContent = info.badge;
      }
      if (fCur) fCur.textContent = info.cur;
      if (fTgt) fTgt.textContent = info.tgt;
      if (fNote) fNote.textContent = info.note;
    };

    dots.forEach((dot) => {
      dot.addEventListener('click', () => selectAxis(dot.dataset.radarAxis));
      dot.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectAxis(dot.dataset.radarAxis);
        }
      });
    });

    axisBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectAxis(btn.dataset.radarBtn));
    });
  }
})();
