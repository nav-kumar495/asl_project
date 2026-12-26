// Lenis Smooth Weighted Scroll + GSAP ScrollTrigger Reference Choreography
// Recreates the exact slide-by-slide framed storytelling of Screen Recording 2026-12-25 175040.mp4:
// 1. Pinned Hero -> Purple Portal straightens (-5.2deg -> 0deg) & takes over 100% of the centered screen,
//    then pans smoothly through 3 seamless matte-clay 3D ASL scenes (Act 1 -> Act 2 -> Act 3).
// 2. White Analytics sheet slides cleanly over purple & pins while cycling:
//    tumbled pills -> growing pink F1 bars -> self-drawing yellow latency wave + continuous right-card KPI scrub.
// 3. Pinned 'From gestures to [landmarks -> recognition -> understanding]' yellow highlight window expands & slides.
// 4. Staggered 01 / 02 / 03 colorful cards with protruding parallax 3D sculptures.
// 5. Masked 4-line statement reveal + Oversized count-up stats + Staggered masonry + Seamless Periwinkle CTA.
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PURPLE_HUD_LABELS = [
  '01 · Browser WebRTC & MediaPipe 21-Point Tracking',
  '02 · Wrist-Relative Normalization (63 Features) & RBF SVM',
  '03 · Temporal Smoothing, Autocomplete & Speech Synthesis',
];

export function initScrollStory({ onAnalyticsProgress } = {}) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navbar = document.getElementById('site-navbar');

  // Weighted Lenis smooth scrolling synced directly with GSAP's ticker
  let lenis = null;
  let rafCallback = null;

  if (!prefersReduced) {
    lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    window.__gtLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    rafCallback = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);
  }

  const ctx = gsap.context(() => {
    if (prefersReduced) {
      if (navbar) navbar.classList.remove('nav-over-purple');
      return;
    }

    const mm = gsap.matchMedia();

    // =========================================================================
    // DESKTOP (>= 1024px): FULL FRAMED PRESENTATION SLIDE CHOREOGRAPHY
    // =========================================================================
    mm.add('(min-width: 1024px)', () => {
      // 1. PINNED HERO -> FULL-CENTER-SCREEN PURPLE TAKEOVER -> 3-ACT VERTICAL 3D PAN
      const heroSection = document.getElementById('hero-section');
      const heroTop = document.getElementById('hero-top-copy');
      const deckAnchor = document.getElementById('hero-deck-anchor');
      const deckYellow = document.getElementById('hero-deck-yellow');
      const deckPink = document.getElementById('hero-deck-pink');
      const portal = document.getElementById('hero-purple-portal');
      const worldTrack = document.getElementById('purple-world-track');
      const orbitals = document.getElementById('purple-orbital-overlay');
      const hud = document.getElementById('purple-hud');
      const hudLabel = document.getElementById('purple-hud-label');
      const hudPips = gsap.utils.toArray('[data-hud-pip]');

      if (heroSection && deckAnchor && portal && worldTrack) {
        let activeAct = -1;
        const setHudAct = (act) => {
          if (act === activeAct) return;
          activeAct = act;
          if (hudLabel) hudLabel.textContent = PURPLE_HUD_LABELS[act] || PURPLE_HUD_LABELS[0];
          hudPips.forEach((p, i) => p.classList.toggle('active', i === act));
        };

        const heroTl = gsap.timeline({
          scrollTrigger: {
            trigger: heroSection,
            start: 'top 20px',
            end: '+=2400',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              // Toggle white navbar strictly once the expanding purple edge reaches behind the navbar row
              if (navbar) {
                navbar.classList.toggle('nav-over-purple', p >= 0.215 && p <= 0.99);
              }
              if (p >= 0.24) {
                const pan = Math.max(0, Math.min(1, (p - 0.24) / 0.68));
                setHudAct(pan < 0.35 ? 0 : pan < 0.72 ? 1 : 2);
              }
            },
            onLeave: () => navbar?.classList.remove('nav-over-purple'),
            onLeaveBack: () => navbar?.classList.remove('nav-over-purple'),
          },
        });

        // Beat A (0.00 -> 0.24): Headline & CTAs clear cleanly before tilted deck expands to 100% of frame
        heroTl.to(heroTop, { y: -88, scale: 0.96, opacity: 0, pointerEvents: 'none', ease: 'power2.in', duration: 0.14 }, 0);
        heroTl.to(deckYellow, { rotate: 0, y: 40, x: 0, opacity: 0, ease: 'power1.out', duration: 0.2 }, 0);
        heroTl.to(deckPink, { rotate: 0, y: 24, x: 0, opacity: 0, ease: 'power1.out', duration: 0.2 }, 0);
        heroTl.to(
          deckAnchor,
          { left: '0%', width: '100%', bottom: '0%', height: '100%', ease: 'power2.inOut', duration: 0.25 },
          0
        );
        heroTl.to(
          portal,
          { rotate: 0, borderRadius: '0px', boxShadow: '0 0 0 rgba(0,0,0,0)', ease: 'power2.inOut', duration: 0.25 },
          0
        );
        heroTl.fromTo(
          hud,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, ease: 'power2.out', duration: 0.1 },
          0.22
        );

        // Beat B (0.24 -> 0.94): Smooth vertical pan across Act 1 -> Act 2 -> Act 3 inside the purple frame
        heroTl.fromTo(
          worldTrack,
          { yPercent: 0 },
          { yPercent: -66.6667, ease: 'none', duration: 0.7 },
          0.24
        );
        if (orbitals) {
          heroTl.fromTo(
            orbitals,
            { y: 60, rotate: -6, scale: 1.08 },
            { y: -90, rotate: 8, scale: 0.96, ease: 'none', duration: 0.75 },
            0.2
          );
        }

        // Beat C (0.94 -> 1.00): Slight breath hold on Act 3 before white Analytics page wipes over
        heroTl.to(hud, { opacity: 0, y: 10, duration: 0.06 }, 0.94);
      }

      // 2. PINNED ANALYTICS PAGE (Matches 00:07.5–00:13.0)
      const analyticsSection = document.querySelector('.ref-analytics');
      const polyLine = document.getElementById('ref-pink-polyline');
      const endDot = document.getElementById('ref-pink-end-dot');
      const pinkNodes = gsap.utils.toArray('.pink-node');
      const wavePath = document.getElementById('ref-yellow-wave-path');
      const latCallout = document.getElementById('ref-latency-callout');
      const tumbledPills = gsap.utils.toArray('.tumbled-pill');
      const demoBars = gsap.utils.toArray('.ref-demo-bar');

      if (analyticsSection) {
        let polyLen = 0;
        if (polyLine?.getTotalLength) {
          polyLen = polyLine.getTotalLength();
          gsap.set(polyLine, { strokeDasharray: polyLen, strokeDashoffset: polyLen });
        }
        if (endDot) gsap.set(endDot, { scale: 0, transformOrigin: 'center center' });
        gsap.set(pinkNodes, { opacity: 0, scale: 0.8, transformOrigin: 'center center' });

        let waveLen = 0;
        if (wavePath?.getTotalLength) {
          waveLen = wavePath.getTotalLength();
          gsap.set(wavePath, { strokeDasharray: waveLen, strokeDashoffset: waveLen });
        }
        if (latCallout) gsap.set(latCallout, { opacity: 0, y: 8 });

        // Scroll-driven physics cascade matching reference 00:07.5–00:09.0:
        // Bottom pills land first, upper pills rain down & tumble into the pile as you scroll through Phase 0
        const pillsTl = gsap.timeline({ paused: true });
        const pillsBottomFirst = [...tumbledPills].reverse();
        pillsBottomFirst.forEach((pill, i) => {
          const rot = parseFloat(pill.getAttribute('data-rot') || '0');
          const driftX = (i % 2 === 0 ? -1 : 1) * (10 + (i % 3) * 6);
          pillsTl.fromTo(
            pill,
            {
              y: -235,
              x: driftX,
              rotation: rot * 2.8,
              opacity: 0,
              scale: 0.92,
            },
            {
              y: 0,
              x: 0,
              rotation: rot,
              opacity: 1,
              scale: 1,
              duration: 0.55,
              ease: 'back.out(1.25)',
            },
            i * 0.09
          );
        });
        pillsTl.progress(0.18);

        // Allow manual click on segment 0 to show settled pile
        document.querySelector('[data-tri-seg="0"]')?.addEventListener('click', () => {
          pillsTl.progress(1);
        });

        ScrollTrigger.create({
          trigger: analyticsSection,
          start: 'top 20px',
          end: '+=1150',
          pin: true,
          scrub: 0.55,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            onAnalyticsProgress?.(p);

            // Scrub pill gravity cascade across Phase 0 (0.00 -> 0.28)
            const pillProgress = Math.min(1, 0.18 + (p / 0.27) * 0.82);
            pillsTl.progress(pillProgress);

            // Draw pink chart line continuously across 0 -> 1
            if (polyLen && polyLine) {
              polyLine.style.strokeDashoffset = String(polyLen * (1 - Math.min(1, p * 1.08)));
            }
            if (pinkNodes[0]) {
              const show1 = p >= 0.25 ? 1 : 0;
              pinkNodes[0].style.opacity = String(show1);
              pinkNodes[0].style.transform = show1 ? 'scale(1)' : 'scale(0.8)';
            }
            if (pinkNodes[1]) {
              const show2 = p >= 0.65 ? 1 : 0;
              pinkNodes[1].style.opacity = String(show2);
              pinkNodes[1].style.transform = show2 ? 'scale(1)' : 'scale(0.8)';
            }
            if (endDot) {
              endDot.style.transform = p >= 0.9 ? 'scale(1)' : 'scale(0)';
            }

            // Animate Phase 1 pink bars growing smoothly
            if (p >= 0.34 && p < 0.72) {
              const bp = Math.min(1, (p - 0.34) / 0.24);
              demoBars.forEach((bar) => {
                const target = Number(bar.getAttribute('data-bar-w') || 80);
                bar.style.width = `${Math.round(14 + (target - 14) * bp)}%`;
              });
            }

            // Draw Phase 2 yellow wave smoothly + reveal 1.2 ms tooltip
            if (waveLen && wavePath && p >= 0.68) {
              const wp = Math.min(1, (p - 0.68) / 0.24);
              wavePath.style.strokeDashoffset = String(waveLen * (1 - wp));
              if (latCallout) {
                latCallout.style.opacity = wp > 0.55 ? '1' : '0';
                latCallout.style.transform = wp > 0.55 ? 'translateY(0)' : 'translateY(8px)';
              }
            }
          },
        });
      }

      // 3. PINNED 'From gestures to [landmarks -> recognition -> understanding]' (Matches 00:13.5–00:16.0)
      const hlSection = document.querySelector('.ref-highlight-section');
      const hlWindow = document.getElementById('highlight-yellow-window');
      const wordTrack = document.getElementById('highlight-word-track');
      const envIcon = document.getElementById('highlight-env-icon');

      if (hlSection && hlWindow && wordTrack) {
        const hlTl = gsap.timeline({
          scrollTrigger: {
            trigger: hlSection,
            start: 'top 20px',
            end: '+=920',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        hlTl.fromTo(
          envIcon,
          { x: -45, y: 36, rotate: -24, opacity: 0, scale: 0.7 },
          { x: 0, y: 0, rotate: -6, opacity: 1, scale: 1, ease: 'power2.out', duration: 0.22 },
          0
        );
        hlTl.fromTo(
          hlWindow,
          { width: '0em', opacity: 0.2 },
          { width: '8.2em', opacity: 1, ease: 'power2.inOut', duration: 0.25 },
          0.08
        );
        hlTl.fromTo(
          wordTrack,
          { xPercent: 0 },
          { xPercent: -66.6667, ease: 'power1.inOut', duration: 0.54 },
          0.32
        );
        hlTl.to(envIcon, { y: -14, rotate: 6, ease: 'none', duration: 0.6 }, 0.3);
      }

      // 4. PINNED NUMBERED 01 / 02 / 03 CARDS (Matches 00:16.3–00:18.2 of reference recording)
      // Cards glide into their elevated-center pyramid while 3D sculptures bloom in sequence 01 -> 02 -> 03
      const numSection = document.querySelector('.ref-numbered-section');
      if (numSection) {
        const numCards = gsap.utils.toArray('.ref-num-outer');
        const numTl = gsap.timeline({
          scrollTrigger: {
            trigger: numSection,
            start: 'top 20px',
            end: '+=780',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });

        const enterY = [110, 42, 145];
        const settleY = [18, -32, 26];
        const cardStarts = [0.0, 0.1, 0.2];
        const artStarts = [0.22, 0.42, 0.62];

        numCards.forEach((card, i) => {
          numTl.fromTo(
            card,
            { y: enterY[i] ?? 80, scale: 0.94, opacity: 0.25 },
            {
              y: settleY[i] ?? 0,
              scale: 1,
              opacity: 1,
              ease: 'power2.out',
              duration: 0.42,
            },
            cardStarts[i] ?? 0
          );

          const art = card.querySelector('.ref-num-art');
          if (art) {
            numTl.fromTo(
              art,
              { x: 44, y: 20, scale: 0.12, rotation: i === 1 ? -28 : 26, opacity: 0 },
              {
                x: 0,
                y: 0,
                scale: 1,
                rotation: 0,
                opacity: 1,
                ease: 'back.out(1.6)',
                duration: 0.32,
              },
              artStarts[i] ?? 0.3
            );
          }

          const digits = card.querySelector('.ref-num-digits');
          if (digits) {
            numTl.fromTo(
              digits,
              { y: 24, opacity: 0.2 },
              { y: 0, opacity: 1, ease: 'power2.out', duration: 0.28 },
              (cardStarts[i] ?? 0) + 0.12
            );
          }
        });
      }

      // 5. PINNED 4-LINE STATEMENT: SCROLL-SCRUBBED WORD REVEAL & POPPING INLINE 3D BADGES (Matches 00:18.6–00:20.2)
      const stmtSection = document.getElementById('statement-section');
      if (stmtSection) {
        const stmtWords = gsap.utils.toArray('#statement-section .stmt-w');
        const badge1 = document.getElementById('stmt-badge-1');
        const badge2 = document.getElementById('stmt-badge-2');

        const stmtTl = gsap.timeline({
          scrollTrigger: {
            trigger: stmtSection,
            start: 'top 20px',
            end: '+=920',
            pin: true,
            scrub: 0.55,
            anticipatePin: 1,
          },
        });

        // Progressive word-by-word baseline unmasking across all 4 lines
        stmtWords.forEach((wordEl, idx) => {
          const t = idx * 0.042;
          stmtTl.fromTo(
            wordEl,
            { yPercent: 120, opacity: 0 },
            { yPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.16 },
            t
          );
        });

        // Inline 3D Badge 1 expands & parts words on Line 2 ('Into [diamond] 63')
        if (badge1) {
          stmtTl.fromTo(
            badge1,
            { width: 0, scale: 0, rotation: -36, opacity: 0 },
            { width: '58px', scale: 1, rotation: 0, opacity: 1, ease: 'back.out(1.7)', duration: 0.18 },
            0.29
          );
        }

        // Inline 3D Badge 2 expands & parts words on Line 4 ('in [orb] Real-Time')
        if (badge2) {
          stmtTl.fromTo(
            badge2,
            { width: 0, scale: 0, rotation: 36, opacity: 0 },
            { width: '56px', scale: 1, rotation: 0, opacity: 1, ease: 'back.out(1.7)', duration: 0.18 },
            0.66
          );
        }

        // Hold settled complete statement cleanly at the end of pin
        stmtTl.to({}, { duration: 0.18 });
      }

      // 7. STAGGERED MASONRY OPPOSING PARALLAX (Matches 00:24.5)
      const midCol = document.querySelector('.ref-masonry-col-offset');
      if (midCol) {
        gsap.fromTo(
          midCol,
          { y: 20 },
          {
            y: -48,
            ease: 'none',
            scrollTrigger: {
              trigger: '.ref-masonry-section',
              start: 'top 85%',
              end: 'bottom 15%',
              scrub: 0.6,
            },
          }
        );
      }
    });

    // =========================================================================
    // MOBILE & TABLET (< 1024px): CLEAN NON-PINNED RESPONSIVE CHOREOGRAPHY
    // =========================================================================
    mm.add('(max-width: 1023px)', () => {
      const portal = document.getElementById('hero-purple-portal');
      if (portal) {
        gsap.fromTo(
          portal,
          { rotate: -2.5, scale: 0.96 },
          {
            rotate: 0,
            scale: 1,
            ease: 'none',
            scrollTrigger: { trigger: portal, start: 'top 85%', end: 'top 25%', scrub: 0.5 },
          }
        );
      }

      const analyticsSection = document.querySelector('.ref-analytics');
      if (analyticsSection) {
        ScrollTrigger.create({
          trigger: analyticsSection,
          start: 'top 75%',
          end: 'bottom 30%',
          onUpdate: (self) => onAnalyticsProgress?.(self.progress),
        });
      }

      const wordTrack = document.getElementById('highlight-word-track');
      if (wordTrack) {
        gsap.fromTo(
          wordTrack,
          { xPercent: 0 },
          {
            xPercent: -66.6667,
            ease: 'power1.inOut',
            scrollTrigger: {
              trigger: '.ref-highlight-section',
              start: 'top 82%',
              end: 'bottom 42%',
              scrub: 0.6,
            },
          }
        );
      }

      // Mobile non-pinned scrubbed reveals for Numbered Cards & 4-Line Statement
      gsap.utils.toArray('.ref-num-outer').forEach((card) => {
        gsap.fromTo(
          card,
          { y: 40, opacity: 0.3 },
          {
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: card, start: 'top 88%', end: 'top 52%', scrub: 0.5 },
          }
        );
      });

      gsap.fromTo(
        '#statement-section .stmt-w',
        { yPercent: 110, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.04,
          ease: 'power2.out',
          scrollTrigger: { trigger: '#statement-section', start: 'top 82%', end: 'center 48%', scrub: 0.5 },
        }
      );
    });

    // =========================================================================
    // SHARED REVEALS ACROSS ALL VIEWPORTS
    // =========================================================================

    // Oversized Statistics (28 / 21 / 99.44%) — settles reliably via once: true
    gsap.utils.toArray('.ref-stat-row').forEach((row) => {
      const illus = row.querySelector('.ref-stat-illus');
      const tag = row.querySelector('.ref-stat-tag');
      const numEl = row.querySelector('.ref-stat-giant');

      if (illus) {
        gsap.fromTo(
          illus,
          { y: 30, scale: 0.9, opacity: 0.35 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: { trigger: row, start: 'top 82%', once: true },
          }
        );
      }

      if (tag) {
        gsap.fromTo(
          tag,
          { rotate: -18, scale: 0.72, opacity: 0 },
          {
            rotate: -7,
            scale: 1,
            opacity: 1,
            duration: 0.56,
            ease: 'back.out(1.8)',
            scrollTrigger: { trigger: row, start: 'top 80%', once: true },
          }
        );
      }

      if (numEl) {
        const target = parseFloat(numEl.getAttribute('data-target') || '0');
        const decimals = parseInt(numEl.getAttribute('data-decimals') || '0', 10);
        const suffix = numEl.getAttribute('data-suffix') || '';
        const state = { val: target * 0.45 };

        gsap.to(state, {
          val: target,
          duration: 0.95,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: row,
            start: 'top 82%',
            once: true,
          },
          onUpdate: () => {
            const txt =
              decimals > 0 ? state.val.toFixed(decimals) : String(Math.round(state.val));
            numEl.textContent = `${txt}${suffix}`;
          },
        });
      }
    });

    // Masonry notes entrance
    gsap.from('.ref-note-card', {
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.06,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '.ref-masonry-grid',
        start: 'top 80%',
        once: true,
      },
    });

    // Final Periwinkle CTA Panel entrance + 3D sculpture float
    const ctaPanel = document.querySelector('.ref-cta-panel');
    if (ctaPanel) {
      gsap.fromTo(
        ctaPanel,
        { y: 32, scale: 0.95 },
        {
          y: 0,
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: ctaPanel,
            start: 'top 92%',
            end: 'top 52%',
            scrub: 0.6,
          },
        }
      );
      const ctaImg = ctaPanel.querySelector('.ref-cta-art img');
      if (ctaImg) {
        gsap.fromTo(
          ctaImg,
          { y: 20, rotate: -3 },
          {
            y: -14,
            rotate: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: ctaPanel,
              start: 'top 90%',
              end: 'bottom 25%',
              scrub: 0.7,
            },
          }
        );
      }
    }
  });

  // Ensure ScrollTrigger positions recalculate once web fonts & images settle
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
  setTimeout(() => ScrollTrigger.refresh(), 250);

  return () => {
    if (navbar) navbar.classList.remove('nav-over-purple');
    if (rafCallback) gsap.ticker.remove(rafCallback);
    if (lenis) {
      lenis.destroy();
      if (window.__gtLenis === lenis) window.__gtLenis = null;
    }
    ctx.revert();
  };
}
