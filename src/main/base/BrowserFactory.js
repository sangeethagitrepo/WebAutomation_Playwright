const { chromium, firefox, webkit } = require('@playwright/test');
const ActionDriver = require('../actiondriver/ActionDriver');

class BrowserFactory {

    static get browser() {
        return ActionDriver.getProperty('browser');
    }

    static get headless() {
        return String(ActionDriver.getProperty('headless')).trim().toLowerCase() === 'true';
    }

    static get url() {
        return ActionDriver.getProperty('url_uk');
    }

    // Launches the browser, opens the URL for the environment and returns { browser, context, page }
    static async configBrowser(env) {
        const browserName = BrowserFactory.browser;
        const headless = BrowserFactory.headless;

        if (browserName === null || browserName === '') {
            throw new Error('Browser not defined in config.properties');
        }

        const name = browserName.toLowerCase();
        let browser;
        let maximized = false;

        // ================= CHROMIUM / CHROME / EDGE =================
        if (name === 'chromium' || name === 'chrome' || name === 'edge') {
            const args = ['--disable-gpu', '--disable-notifications', '--disable-dev-shm-usage'];
            if (!headless) {
                // start-maximized works on Windows/Linux, window-size is the fallback on macOS
                args.push('--start-maximized', '--window-size=1920,1080');
                maximized = true;
            }
            const options = { headless, args };
            if (name === 'chrome') {
                options.channel = 'chrome';   // Google Chrome installed on the machine
            } else if (name === 'edge') {
                options.channel = 'msedge';   // Microsoft Edge installed on the machine
            }
            browser = await chromium.launch(options);
        }

        // ================= FIREFOX =================
        else if (name === 'firefox') {
            browser = await firefox.launch({ headless });
        }

        // ================= WEBKIT (SAFARI ENGINE) =================
        else if (name === 'webkit') {
            browser = await webkit.launch({ headless });
        }

        else {
            throw new Error('Unsupported browser: ' + browserName);
        }

        try {
            // ================= COMMON CONFIG =================
            // viewport null = use the real (maximized) window size
            const context = await browser.newContext(
                maximized ? { viewport: null } : { viewport: { width: 1920, height: 1080 } });

            const implicitWait = parseInt(ActionDriver.getProperty('implicitWait'), 10);
            const navigationTimeout = parseInt(ActionDriver.getProperty('navigationTimeout') || '60', 10);
            context.setDefaultTimeout(implicitWait * 1000);
            context.setDefaultNavigationTimeout(navigationTimeout * 1000);

            const page = await context.newPage();

            const url = ActionDriver.getProperty('url_' + env.toLowerCase());

            console.log('Launching URL : ' + url);

            if (url === null || url === '') {
                throw new Error('URL not defined for environment: ' + env);
            }

            await page.goto(url);

            return { browser, context, page };
        } catch (e) {
            await browser.close();
            throw e;
        }
    }
}

module.exports = BrowserFactory;
