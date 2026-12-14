# WebAutomation_Playwright

SelfDrive web automation framework in Playwright + Cucumber (JavaScript).
It follows the same layers and names as the Java Selenium framework (`WebAutomation_Java`).

## Setup (one time)

Needs Node.js 18 or newer.

```bash
npm install
npx playwright install
```

`npx playwright install` downloads the Chromium, Firefox and WebKit browsers that Playwright uses.

## Run

```bash
npm test                      # runs tags "@home and not @pending"
TAGS="@test" npm test         # run other tags without editing TestRunner.js
TAGS="@test or @test1" npm test
npm run test:dry              # checks that every feature step has a step definition
```

Browser, headless mode, URLs, waits and test data are in `src/test/resources/config.properties`.

## Reports

| Report | Location |
|---|---|
| Custom HTML report with a screenshot per step | `test-output/<dd_MM_yyyy>/SelfDrive_<timestamp>.html` |
| Same report with a fixed name (for Jenkins) | `test-output/<dd_MM_yyyy>/jenkins-report.html` |
| Cucumber HTML and JSON | `target/cucumber-reports/` |

Screenshots are JPEG to keep the report small. Change `screenshotQuality` or set
`screenshotOnPass =false` in `config.properties` to make it smaller still.

## Structure

```
src/main/actiondriver/ActionDriver.js    wrapper methods + config.properties loader
src/main/actiondriver/RunTimeData.js     test data from config + values stored at run time
src/main/base/BaseClass.js               setupDriver / quitDriver / getPage / getActionDriver
src/main/base/BrowserFactory.js          launches the browser and opens the URL
src/main/pages/HomePage.js               locators ("type==value" format)
src/main/pages/PageManager.js            page object manager
src/main/reports/ExtentReport.js         HTML report (same method names as the Java class)
src/test/hooks/Hooks.js                  BeforeAll / Before / After / AfterAll
src/test/runners/TestRunner.js           Cucumber options (features, glue, plugins, tags)
src/test/stepdefinitions/HomeTest.js     step definitions
src/test/resources/config.properties
src/test/resources/features/Home.feature
src/test/resources/test-data/
```

## Java to JavaScript differences

- Every ActionDriver and ExtentReport call that touches the browser is `async`, so use `await`.
- `getPage()` returns the Playwright `Page`. It replaces `getDriver()`.
- `getElement(locator)` returns a Playwright `Locator` for the first match.
- Cucumber JS has no `And` function. Use `Given`, `When` or `Then` (they match any keyword).
- Playwright waits for elements automatically. `implicitWait` is that timeout;
  `explicitWait` is used by the `waitFor...`, `isDisplayed` and `verify...` methods.
- Locators keep the Java format, so they can be copied across unchanged:
  `id==`, `xpath==`, `css==`, `name==`, `classname==`.

## Not ported yet

These were used by `HomeTest.java` but were not in the shared Java files:

- ActionDriver methods: `selectDateAndTime`, `selectSubscriptionMonth`, `verifySelectedMonth`,
  `validateSelectedDurationMonth`, `validateDefaultPickupAndDropDatesForMonth`,
  `validateDefaultPickupAndDropDatesForWeek`
- HomePage locators: `EDIT_MONTH_TXT`, `EDIT_MONTH_BTN`, `ONE_MONTH_BTN`, `SELECT_FAV_CAR_TITLE`
- `EmailUtil` (report email)

The 13 steps that need them are at the bottom of `HomeTest.js` and return `pending`.
The two scenarios that use them are tagged `@pending` in `Home.feature`, so `npm test` skips them.
