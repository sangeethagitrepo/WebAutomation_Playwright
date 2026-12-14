const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { expect } = require('@playwright/test');
const ExtentReport = require('../reports/ExtentReport');

// Config Path
const FILE_PATH = path.join(process.cwd(), 'src', 'test', 'resources', 'config.properties');

let properties = null;

class ActionDriver {

    static FILE_PATH = FILE_PATH;

    // ================= Constructor =================
    constructor(page) {
        this.page = page;
        ActionDriver.loadConfig();
        this.explicitWait = parseInt(ActionDriver.getProperty('explicitWait'), 10) * 1000;
    }

    // ================= Load Properties Once =================
    static loadConfig() {
        if (properties !== null) {
            return; // already loaded
        }
        try {
            const loaded = {};
            const lines = fs.readFileSync(FILE_PATH, 'utf8').split(/\r?\n/);
            for (const rawLine of lines) {
                const line = rawLine.trim();
                if (line === '' || line.startsWith('#') || line.startsWith('!')) {
                    continue;
                }
                // key and value are separated by the FIRST "=" (values may contain "=")
                const index = line.indexOf('=');
                if (index === -1) {
                    continue;
                }
                loaded[line.substring(0, index).trim()] = line.substring(index + 1).trim();
            }
            properties = loaded;
        } catch (e) {
            throw new Error('Unable to load config.properties from: ' + FILE_PATH, { cause: e });
        }
    }

    static getProperty(key) {
        if (properties === null) {
            throw new Error('Config not loaded. Ensure loadConfig() is called in BeforeAll.');
        }
        const value = properties[key];
        return value === undefined ? null : value;
    }

    // ================= Locator Handling =================
    // Same locator format as the Java framework: "type==value"
    // Supported types: id, xpath, css, name, classname
    getElementBy(locator) {
        try {
            const index = locator.indexOf('==');
            if (index === -1) {
                throw new Error('Missing "==" separator');
            }
            const type = locator.substring(0, index).trim();
            const value = locator.substring(index + 2).trim();

            switch (type.toLowerCase()) {
                case 'id':
                    return `[id="${value}"]`;
                case 'xpath':
                    return `xpath=${value}`;
                case 'css':
                    return `css=${value}`;
                case 'name':
                    return `[name="${value}"]`;
                case 'classname':
                    return `.${value}`;
                default:
                    throw new Error('Unsupported locator type: ' + type);
            }
        } catch (e) {
            throw new Error('Invalid locator format: ' + locator, { cause: e });
        }
    }

    // Returns a Playwright Locator for the FIRST match (same as Selenium findElement)
    getElement(locator) {
        return this.page.locator(this.getElementBy(locator)).first();
    }

    // Returns an array of Playwright Locators (same as Selenium findElements)
    async getElements(locator) {
        try {
            return await this.page.locator(this.getElementBy(locator)).all();
        } catch (e) {
            throw new Error('Elements not found: ' + locator, { cause: e });
        }
    }

    // ================= Text =================
    async getText(locator) {
        try {
            return (await this.getElement(locator).innerText()).trim();
        } catch (e) {
            throw new Error('Unable to getText on: ' + locator, { cause: e });
        }
    }

    async verifyTextEquals(locator, expected) {
        try {
            const actual = await this.getText(locator);
            const status = actual.trim() === expected.trim();
            if (status) {
                console.log('PASS : ' + expected + ' ' + actual);
            } else {
                console.log('FAIL : ' + expected + ' ' + actual);
            }
            assert.strictEqual(actual.trim(), expected.trim());
            await ExtentReport.passStep(this.page, 'PASS : ', expected, actual);
        } catch (e) {
            throw new Error('Compared Text are not same: ' + locator, { cause: e });
        }
    }

    async getAttribute(locator, attribute) {
        try {
            // DOM property first (like Selenium getAttribute), then the HTML attribute
            return await this.getElement(locator).evaluate((node, name) => {
                const property = node[name];
                if (typeof property === 'string' || typeof property === 'number' || typeof property === 'boolean') {
                    return String(property);
                }
                return node.getAttribute(name);
            }, attribute);
        } catch (e) {
            throw new Error('Unable to get attribute "' + attribute + '" on: ' + locator, { cause: e });
        }
    }

    // ================= Click =================
    async click(locator) {
        try {
            await this.getElement(locator).click();
        } catch (e) {
            throw new Error('Unable to click on: ' + locator, { cause: e });
        }
    }

    async clickUsingJS(locator) {
        try {
            await this.getElement(locator).evaluate((node) => node.click());
        } catch (e) {
            throw new Error('Unable to click using JS on: ' + locator, { cause: e });
        }
    }

    // ================= Enter Text =================
    async enterText(locator, value) {
        try {
            await this.getElement(locator).fill(value);
        } catch (e) {
            throw new Error('Unable to enter the text on: ' + locator, { cause: e });
        }
    }

    async enterTextJS(locator, value) {
        try {
            await this.getElement(locator).evaluate((node, text) => { node.value = text; }, value);
        } catch (e) {
            throw new Error('Unable to enter the text on: ' + locator, { cause: e });
        }
    }

    // ================= Waits =================
    async waitForVisible(locator) {
        try {
            await this.getElement(locator).waitFor({ state: 'visible', timeout: this.explicitWait });
        } catch (e) {
            throw new Error('Element not visible: ' + locator, { cause: e });
        }
    }

    async waitForClickable(locator) {
        try {
            const element = this.getElement(locator);
            await expect(element).toBeVisible({ timeout: this.explicitWait });
            await expect(element).toBeEnabled({ timeout: this.explicitWait });
        } catch (e) {
            throw new Error('Element not clickable: ' + locator, { cause: e });
        }
    }

    // Waits until the attribute has a non-empty value (element may be hidden)
    async waitForVisibleAttribute(locator, attribute) {
        try {
            await expect
                .poll(async () => ((await this.getAttribute(locator, attribute)) || '').trim(),
                    { timeout: this.explicitWait })
                .not.toBe('');
        } catch (e) {
            throw new Error('Attribute "' + attribute + '" has no value on: ' + locator, { cause: e });
        }
    }

    // ================= State Checks =================
    async isDisplayed(locator) {
        try {
            await expect(this.getElement(locator)).toBeVisible({ timeout: this.explicitWait });
            return true;
        } catch (e) {
            throw new Error('Element is not displayed: ' + locator, { cause: e });
        }
    }

    async isEnabled(locator) {
        try {
            await expect(this.getElement(locator)).toBeEnabled({ timeout: this.explicitWait });
            return true;
        } catch (e) {
            throw new Error('Element is not enabled: ' + locator, { cause: e });
        }
    }

    // Returns true/false and does not fail the step.
    // checkbox/radio -> checked, option -> selected, others -> aria-selected="true" or class active/selected
    async isSelected(locator) {
        try {
            const selected = await this.getElement(locator).evaluate((node) => {
                if (node instanceof HTMLInputElement && (node.type === 'checkbox' || node.type === 'radio')) {
                    return node.checked;
                }
                if (node instanceof HTMLOptionElement) {
                    return node.selected;
                }
                const classes = String(node.getAttribute('class') || '');
                return node.getAttribute('aria-selected') === 'true' || /(^|\s)(active|selected)(\s|$)/.test(classes);
            });
            console.log('isSelected : ' + locator + ' -> ' + selected);
            return selected;
        } catch (e) {
            throw new Error('Unable to check selected state on: ' + locator, { cause: e });
        }
    }

    async verifyImageLoaded(locator) {
        try {
            const image = this.getElement(locator);
            await expect
                .poll(async () => image.evaluate((img) => img.complete && img.naturalWidth > 0),
                    { timeout: this.explicitWait })
                .toBe(true);
        } catch (e) {
            throw new Error('Image is not loaded: ' + locator, { cause: e });
        }
    }

    // ================= Page Checks =================
    // Returns the current URL. When expectedUrl is given, it is also verified.
    async getCurrentURL(expectedUrl) {
        const actual = this.page.url();
        if (expectedUrl !== undefined && expectedUrl !== null) {
            const strip = (url) => String(url).trim().replace(/\/+$/, '');
            assert.strictEqual(strip(actual), strip(expectedUrl), 'URL mismatch');
        }
        return actual;
    }

    // Returns the page title. When expectedTitle is given, it is also verified.
    async getPageTitle(expectedTitle) {
        const actual = (await this.page.title()).trim();
        if (expectedTitle !== undefined && expectedTitle !== null) {
            assert.strictEqual(actual, String(expectedTitle).trim(), 'Page title mismatch');
        }
        return actual;
    }

    // ================= Scroll =================
    async scrollByLimit(pixels) {
        try {
            await this.page.evaluate((y) => window.scrollBy(0, y), pixels);
        } catch (e) {
            throw new Error('Unable to scroll by: ' + pixels, { cause: e });
        }
    }

    // ================= File Upload =================
    async uploadFile(locator, filePath) {
        try {
            await this.getElement(locator).setInputFiles(filePath);
        } catch (e) {
            throw new Error('Unable to upload the file on: ' + locator, { cause: e });
        }
    }

    // ================= Browser Utilities =================
    async refreshPage() {
        try {
            await this.page.reload();
        } catch (e) {
            throw new Error('Unable to refresh the page', { cause: e });
        }
    }

    // Playwright cannot maximize an open window. Headed Chromium/Chrome/Edge already start
    // maximized (see BrowserFactory); for fixed-viewport runs this sets a full HD viewport.
    async maximizeWindow() {
        try {
            if (this.page.viewportSize() !== null) {
                await this.page.setViewportSize({ width: 1920, height: 1080 });
            }
        } catch (e) {
            throw new Error('Unable to maximize the window', { cause: e });
        }
    }
}

module.exports = ActionDriver;
