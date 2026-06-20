# Anti Brainrot

An aggressive browser extension designed to eliminate short-form video content and infinite scrolling feeds from your digital life. Built primarily for LibreWolf and Firefox-based browsers.

## Features
* **Kicks you out** if you try to open YouTube Shorts, Instagram Reels, or Facebook Reels.
* **Cleans Your Feeds:** Silently hides short-form video thumbnails from your YouTube and Instagram homepages so you aren't even tempted.
* **Turns Facebook into Messenger:** Blocks the Facebook newsfeed entirely and forces you straight to Messenger.
* **Kills TikTok & Twitter:** Blocks the entire TikTok domain and instantly ejects you if you try to look at Twitter's Explore or Trending pages.
* **DM Friendly:** You can still freely message your friends on Instagram and Facebook, but the extension silently kills the audio and video of any reel or short they send you.

Runs entirely locally, uses near-zero CPU power with a debounced hybrid observer, and doesn't track any of your data. Just a tool to help you lock in.

## Installation

### Permanent Installation
1. Type `about:config` in your URL bar and accept the risk.
2. Search for `xpinstall.signatures.required` and double-click to set it to **false**.
3. Select all the files inside this extension's folder (not the folder itself), right-click, and send them to a ZIP file.
4. Rename that `.zip` file so it ends in `.xpi` (e.g., `anti-brainrot.xpi`).
5. Go to `about:addons`, click the gear icon ⚙️, and select **Install Add-on From File...**. Choose your `.xpi` file.

## Customization

### The "Lock In" Screen
When you try to visit a blocked route or domain, you are redirected to a Lock In screen. You can customize the image shown on this screen:
1. Find a GIF or image you want to use.
2. Rename it to `lock-in.gif` or point to a custom image in the `images/` directory.
3. Place it in the root of the extension folder before installing.
