/**
 * Anti-Brainrot Content Script
 * 
 * Enforces self-control mechanisms by aggressively blocking short-form media.
 * Primary Control: Route enforcement
 * Secondary Control: DOM enforcement
 */

(function () {
    // ---- 1. State & Constants ----
    const STATE = {
        isProtectedPage: false,
        observerActive: false,
        healthRetries: 0,
        MAX_RETRIES: 3
    };

    const PLATFORMS = {
        YOUTUBE: 'youtube',
        INSTAGRAM: 'instagram',
        TIKTOK: 'tiktok',
        FACEBOOK: 'facebook',
        TWITTER: 'twitter'
    };

    let lockInUrl = null;
    try {
        lockInUrl = browser.runtime.getURL("lock-in.html");
    } catch(e) {
        lockInUrl = "about:blank";
    }

    // ---- 2. Safe DOM/API References ----
    const safeLocationReplace = window.location.replace.bind(window.location);
    const hostname = window.location.hostname;
    
    // ---- 3. Platform Detection ----
    let currentPlatform = null;
    if (hostname === "youtube.com" || hostname.endsWith(".youtube.com") || hostname === "youtu.be" || hostname === "youtube-nocookie.com" || hostname.endsWith(".youtube-nocookie.com")) {
        currentPlatform = PLATFORMS.YOUTUBE;
    } else if (hostname === "instagram.com" || hostname.endsWith(".instagram.com")) {
        currentPlatform = PLATFORMS.INSTAGRAM;
    } else if (hostname === "tiktok.com" || hostname.endsWith(".tiktok.com")) {
        currentPlatform = PLATFORMS.TIKTOK;
    } else if (hostname === "facebook.com" || hostname.endsWith(".facebook.com")) {
        currentPlatform = PLATFORMS.FACEBOOK;
    } else if (hostname === "twitter.com" || hostname.endsWith(".twitter.com") || hostname === "x.com" || hostname.endsWith(".x.com")) {
        currentPlatform = PLATFORMS.TWITTER;
    }

    if (window.location.href.startsWith(lockInUrl.split('?')[0])) {
        STATE.isProtectedPage = true;
        return;
    }

    if (!currentPlatform) return;

    // ---- 4. Enforcement Actions ----
    
    function eject(source) {
        if (STATE.isProtectedPage) return;
        safeLocationReplace(`${lockInUrl}?source=${source}`);
    }

    function removeElement(el) {
        if (el && el.parentNode) {
            el.parentNode.removeChild(el);
        }
    }

    function overlayElement(el) {
        if (!el || el.dataset.brainrotBlocked === 'true') return;
        
        if (el.tagName && el.tagName.toLowerCase() === 'video') {
            try {
                el.pause();
                el.removeAttribute('src');
                el.load();
            } catch (e) {}
        }
        
        el.dataset.brainrotBlocked = 'true';
    }

    // ---- 5. Platform Strategies ----
    
    const Strategies = {
        youtube: {
            checkRoute: () => {
                const path = window.location.pathname;
                if (path.startsWith('/shorts/') || window.location.href.includes('/embed/shorts/')) {
                    eject('youtube');
                    return true;
                }
                return false;
            },
            enforceDOM: () => {
                if (window.location.pathname === '/results') {
                    const urlParams = new URLSearchParams(window.location.search);
                    if (!urlParams.has('sp')) {
                        const videoChip = document.querySelector('a[href*="EgIQAQ"]');
                        if (videoChip) {
                            videoChip.click();
                            return;
                        }
                    }
                }

                const ytSelectors = [
                    'ytd-rich-shelf-renderer[is-shorts]',
                    'ytd-reel-shelf-renderer',
                    'a[title="Shorts"]',
                    'a[href^="/shorts/"]',
                    'ytd-watch-next-secondary-results-renderer'
                ];
                ytSelectors.forEach(selector => {
                    document.querySelectorAll(selector).forEach(el => {
                        let parent = el.closest('ytd-rich-shelf-renderer') || 
                                     el.closest('ytd-reel-shelf-renderer') ||
                                     el.closest('ytd-rich-item-renderer') ||
                                     el.closest('ytd-video-renderer') ||
                                     el.closest('ytd-grid-video-renderer') || el;
                        removeElement(parent);
                    });
                });
            }
        },
        instagram: {
            checkRoute: () => {
                const path = window.location.pathname;
                if (path === '/' || path.startsWith('/explore') || path.startsWith('/reel/') || path.startsWith('/reels/')) {
                    eject('instagram');
                    return true;
                }
                return false;
            },
            enforceDOM: () => {
                if (window.location.pathname.startsWith('/direct/')) return;
                
                document.querySelectorAll('a[href^="/reels/"], a[href^="/reel/"], a[href*="/reels/"]').forEach(removeElement);

                document.querySelectorAll('video').forEach(video => {
                    if (video.videoHeight > 0 && video.videoWidth > 0 && video.videoHeight > video.videoWidth * 1.2) {
                        overlayElement(video);
                    }
                });
            }
        },
        tiktok: {
            checkRoute: () => {
                const path = window.location.pathname;
                if (path === '/' || path.startsWith('/foryou') || path.startsWith('/explore')) {
                    eject('tiktok');
                    return true;
                }
                return false;
            },
            enforceDOM: () => {
                document.querySelectorAll('video').forEach(video => {
                    video.pause();
                    video.removeAttribute('src');
                    video.style.setProperty('opacity', '0', 'important');
                    
                    let parent = video.parentElement;
                    if (parent && video.clientWidth > 0 && video.clientHeight > 0) {
                        let widthDiff = Math.abs(parent.clientWidth - video.clientWidth);
                        let heightDiff = Math.abs(parent.clientHeight - video.clientHeight);
                        if (widthDiff < 100 && heightDiff < 100) {
                            parent.style.setProperty('background-color', 'black', 'important');
                            parent.style.setProperty('background-image', 'none', 'important');
                            Array.from(parent.children).forEach(child => {
                                if (child !== video) child.style.setProperty('opacity', '0', 'important');
                            });
                        }
                    }
                });
            }
        },
        facebook: {
            checkRoute: () => {
                const path = window.location.pathname;
                if (path.startsWith('/reel/') || path.startsWith('/reels/') || path.startsWith('/watch/')) {
                    eject('facebook');
                    return true;
                }
                const isAuth = path.startsWith('/login') || path.startsWith('/dialog') || 
                               path.startsWith('/recover') || path.startsWith('/checkpoint') ||
                               path.startsWith('/messages');
                if (!isAuth) {
                    safeLocationReplace("https://www.facebook.com/messages");
                    return true;
                }
                return false;
            },
            enforceDOM: () => {}
        },
        twitter: {
            checkRoute: () => {
                const path = window.location.pathname;
                if (path.startsWith('/explore') || path.startsWith('/i/trends')) {
                    eject('twitter');
                    return true;
                }
                return false;
            },
            enforceDOM: () => {
                if (window.location.pathname === '/home') {
                    document.querySelectorAll('div[role="tab"]').forEach(tab => {
                        if (tab.innerText && tab.innerText.includes("Following")) {
                            if (tab.getAttribute('aria-selected') !== 'true') tab.click();
                        }
                    });
                }
            }
        }
    };

    // ---- 6. Core Enforcement Loop ----
    
    function runCriticalChecks() {
        if (STATE.isProtectedPage) return;
        try {
            const strategy = Strategies[currentPlatform];
            if (strategy) strategy.checkRoute();
        } catch (e) {
            eject(currentPlatform);
        }
    }

    let debounceTimer = null;
    function runDebouncedScans() {
        if (STATE.isProtectedPage) return;
        if (debounceTimer) return;
        debounceTimer = setTimeout(() => {
            debounceTimer = null;
            try {
                const strategy = Strategies[currentPlatform];
                if (strategy) strategy.enforceDOM();
            } catch (e) {
                eject(currentPlatform);
            }
        }, 100);
    }

    // ---- 7. Listeners & Observers ----
    
    let observer = null;
    function initObserver() {
        if (observer) observer.disconnect();
        observer = new MutationObserver(() => {
            runCriticalChecks();
            runDebouncedScans();
        });
        observer.observe(document.documentElement, { childList: true, subtree: true });
        STATE.observerActive = true;
    }

    let lastUrl = window.location.href;
    setInterval(() => {
        if (window.location.href !== lastUrl) {
            lastUrl = window.location.href;
            runCriticalChecks();
        }
    }, 200);

    document.addEventListener('click', (e) => {
        let link = e.target.closest('a');
        if (link && link.href) {
            const href = link.href;
            if (currentPlatform === PLATFORMS.INSTAGRAM && (href.includes('/reel/') || href.includes('/reels/'))) {
                e.preventDefault(); e.stopPropagation(); eject('instagram');
            } else if (currentPlatform === PLATFORMS.YOUTUBE && href.includes('/shorts/')) {
                e.preventDefault(); e.stopPropagation(); eject('youtube');
            } else if (currentPlatform === PLATFORMS.FACEBOOK && (href.includes('/reel/') || href.includes('/reels/') || href.includes('/watch/'))) {
                e.preventDefault(); e.stopPropagation(); eject('facebook');
            }
        }
    }, true);

    setInterval(() => {
        if (STATE.isProtectedPage) return;
        try {
            if (!document.documentElement || document.readyState === 'loading') return;
            const testDiv = document.createElement('div');
            testDiv.style.display = 'none';
            document.documentElement.appendChild(testDiv);
            document.documentElement.removeChild(testDiv);
            STATE.healthRetries = 0;
        } catch (e) {
            STATE.healthRetries++;
            if (STATE.healthRetries > STATE.MAX_RETRIES) {
                eject(currentPlatform);
            } else {
                initObserver();
            }
        }
    }, 5000);

    runCriticalChecks();
    runDebouncedScans();
    initObserver();

})();
