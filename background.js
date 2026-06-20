browser.webRequest.onBeforeRequest.addListener(
    function(details) {
        if (details.type === "main_frame") {
            return { redirectUrl: browser.runtime.getURL("lock-in.html?source=youtube") };
        }
        return { cancel: true };
    },
    { urls: ["*://*.youtube.com/shorts/*", "*://youtube.com/shorts/*"] },
    ["blocking"]
);

browser.webRequest.onBeforeRequest.addListener(
    function(details) {
        if (details.type === "main_frame") {
            return { redirectUrl: browser.runtime.getURL("lock-in.html?source=instagram") };
        }
        return { cancel: true };
    },
    { urls: ["*://*.instagram.com/reels/*", "*://*.instagram.com/reel/*", "*://instagram.com/reels/*", "*://instagram.com/reel/*"] },
    ["blocking"]
);
