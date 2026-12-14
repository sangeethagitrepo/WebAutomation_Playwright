const ActionDriver = require('../actiondriver/ActionDriver');
const PageManager = require('../pages/PageManager');
const BrowserFactory = require('./BrowserFactory');

// One browser per scenario. Cucumber runs each parallel worker in its own process,
// so these module-level variables play the role of the ThreadLocal fields in Java.
let browser = null;
let context = null;
let page = null;
let actionDriver = null;
let pageManager = null;
let currentEnv = null;

class BaseClass {

    // ================= LOAD CONFIG =================
    static loadFrameworkConfig() {
        ActionDriver.loadConfig();
    }

    // ================= SETUP =================
    static async setupDriver(env) {
        const launched = await BrowserFactory.configBrowser(env);
        browser = launched.browser;
        context = launched.context;
        page = launched.page;
        currentEnv = env;

        actionDriver = new ActionDriver(page);
        pageManager = new PageManager(page);
    }

    // ================= TEARDOWN =================
    static async quitDriver() {
        if (browser !== null) {
            await browser.close();
        }
        browser = null;
        context = null;
        page = null;
        actionDriver = null;
        pageManager = null;
        currentEnv = null;
    }

    // Playwright Page - the equivalent of getDriver() in the Java framework
    static getPage() {
        return page;
    }

    static getContext() {
        return context;
    }

    static getActionDriver() {
        return actionDriver;
    }

    static getPageManager() {
        return pageManager;
    }

    // Environment passed to setupDriver, for example "UK"
    static getEnv() {
        return currentEnv;
    }

    // ================= STATIC WAIT =================
    static async staticWait(seconds) {
        await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    }
}

module.exports = BaseClass;
