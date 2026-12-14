const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');
const BaseClass = require('../../main/base/BaseClass');
const ActionDriver = require('../../main/actiondriver/ActionDriver');
const RunTimeData = require('../../main/actiondriver/RunTimeData');
const HomePage = require('../../main/pages/HomePage');
const ExtentReport = require('../../main/reports/ExtentReport');

const { setupDriver, getPage, getActionDriver } = BaseClass;

// Cucumber JS has no separate "And" function: Given / When / Then match any keyword,
// so the Java @And steps are written with When / Then here.

// Used by steps that still need locators or ActionDriver methods which were not in the
// shared Java files. Cucumber reports these steps as "pending" instead of failing silently.
function notPortedYet(needs) {
    console.log('PENDING : ' + needs);
    return 'pending';
}

Given('user launches the {string} website', async function (env) {
    ExtentReport.createStep('Given', 'user launches the ' + env + ' website');
    try {
        await setupDriver(env);
        await ExtentReport.passStep(getPage(), env + ' website launches successfully');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to launch ' + env + ' website', e);
        throw new Error('Unable to launches the ' + env + ' website: ' + e.message, { cause: e });
    }
});

Then('url title and logo should be displayed', async function () {
    ExtentReport.createStep('Then', 'url title and logo should be displayed');
    try {
        // The Java step read "url_local", which is not in config.properties,
        // so the URL of the launched environment is used instead.
        const expectedUrl = ActionDriver.getProperty('url_' + BaseClass.getEnv().toLowerCase());
        await getActionDriver().getCurrentURL(expectedUrl);

        const expectedTitle = ActionDriver.getProperty('page_title');
        await getActionDriver().getPageTitle(expectedTitle);

        await getActionDriver().isDisplayed(HomePage.LOGO);

        await ExtentReport.passStep(getPage(), 'Homepage loaded successfully');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to validate url title and logo', e);
        throw new Error('Unable to validate url title and logo: ' + e.message, { cause: e });
    }
});

Then('homepage elements should be displayed', async function () {
    ExtentReport.createStep('Then', 'homepage elements should be displayed');
    try {
        await getActionDriver().verifyTextEquals(HomePage.HOME_MENU, 'Home');
        await getActionDriver().verifyTextEquals(HomePage.SERVICES_MENU, 'Services');
        await getActionDriver().verifyTextEquals(HomePage.HOW_IT_WORKS, 'How it Works');
        await getActionDriver().verifyTextEquals(HomePage.FAQ_MENU, 'FAQ');
        await getActionDriver().verifyTextEquals(HomePage.ABOUT_US_MENU, 'About Us');
        await getActionDriver().verifyTextEquals(HomePage.CONTACT_US_MENU, 'Contact Us');
        await getActionDriver().verifyTextEquals(HomePage.MONTHLY_TAB, 'Monthly');
        await getActionDriver().verifyTextEquals(HomePage.DAILY_WEEKLY_TAB, 'Daily/Weekly');

        await ExtentReport.passStep(getPage(), 'Homepage menu validation successful');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Homepage validation failed', e);
        throw new Error('Unable to validate the homepage elements: ' + e.message, { cause: e });
    }
});

When('user swipes the banner', async function () {
    ExtentReport.createStep('When', 'user swipes the banner');
    try {
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_NEXT);
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_NEXT);
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_NEXT);

        await ExtentReport.passStep(getPage(), 'Swiped banner successfully');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to swipe the banner', e);
        throw new Error('Unable to swipe the banner: ' + e.message, { cause: e });
    }
});

Then('banner should change', async function () {
    ExtentReport.createStep('Then', 'banner should change');
    try {
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_PREV);
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_PREV);
        await getActionDriver().verifyImageLoaded(HomePage.HOME_BANNER);
        await getActionDriver().clickUsingJS(HomePage.MAINBANNER_PREV);

        await ExtentReport.passStep(getPage(), 'Banners are validated');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to change the banner', e);
        throw new Error('Unable to change the banner: ' + e.message, { cause: e });
    }
});

When('monthly tab is selected by default', async function () {
    ExtentReport.createStep('When', 'monthly tab is selected by default');
    try {
        await getActionDriver().isDisplayed(HomePage.MONTHLY_TAB);
        await getActionDriver().isSelected(HomePage.MONTHLY_TAB);

        await ExtentReport.passStep(getPage(), 'Monthly tab is selected by default');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to validate default selected tab', e);
        throw new Error('Unable to validate default selected tab: ' + e.message, { cause: e });
    }
});

Then('booking fields should be visible', async function () {
    ExtentReport.createStep('Then', 'booking fields should be visible');
    try {
        //validate PickupTab
        await getActionDriver().waitForVisible(HomePage.PICKUP_LOCATION);
        await getActionDriver().isDisplayed(HomePage.PICKUP_LOCATION);
        await getActionDriver().isDisplayed(HomePage.PICKUP_DATE);
        await getActionDriver().isDisplayed(HomePage.PICKUP_TIME);

        //validate DropTab
        await getActionDriver().waitForVisible(HomePage.DROP_DATE);
        await getActionDriver().isDisplayed(HomePage.DROP_DATE);
        await getActionDriver().isDisplayed(HomePage.DROP_TIME);
        await getActionDriver().isDisplayed(HomePage.DRIVER_AGE_LABEL);
        await getActionDriver().isDisplayed(HomePage.DRIVER_AGE);

        await ExtentReport.passStep(getPage(), 'Booking fields are visible');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to validate the booking fields', e);
        throw new Error('Unable to validate the booking fields: ' + e.message, { cause: e });
    }
});

When('user enters pickup location', async function () {
    ExtentReport.createStep('When', 'user enters pickup location');
    try {
        //pickuplocation
        await getActionDriver().waitForClickable(HomePage.PICKUP_LOCATION);
        await getActionDriver().clickUsingJS(HomePage.PICKUP_LOCATION);
        await getActionDriver().enterTextJS(HomePage.PICKUP_LOCATION, RunTimeData.pickuplocation());

        await getActionDriver().waitForClickable(HomePage.GOOGLE_LOCATION);

        await getActionDriver().clickUsingJS(HomePage.GOOGLE_LOCATION);

        await ExtentReport.passStep(getPage(), 'User entered the pickup location');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to enter pickup location', e);
        throw new Error('Unable to enter pickup location: ' + e.message, { cause: e });
    }
});

When('user enters pickup location {string}', async function (location) {
    ExtentReport.createStep('When', 'user enters pickup location "' + location + '"');
    try {
        //pickuplocation
        await getActionDriver().waitForClickable(HomePage.PICKUP_LOCATION);
        const input = getActionDriver().getElement(HomePage.PICKUP_LOCATION);
        await input.click();
        await input.clear();
        // typed key by key (like sendKeys) so the Google suggestions list opens
        await input.pressSequentially(location, { delay: 30 });

        await getActionDriver().waitForClickable(HomePage.GOOGLE_LOCATION);
        await input.press('ArrowDown');
        await input.press('Enter');

        await getActionDriver().waitForVisibleAttribute(HomePage.HID_PICKUP_LOCATION, 'value');
        const storedLocation = await getActionDriver().getAttribute(HomePage.HID_PICKUP_LOCATION, 'value');

        if (storedLocation === null || storedLocation.trim() === '') {
            throw new Error('Pickup location was not populated in hid_pickup_location');
        }

        await ExtentReport.passStep(getPage(), 'User entered the pickup location');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to enter pickup location', e);
        throw new Error('Unable to enter pickup location: ' + e.message, { cause: e });
    }
});

Then('drop off at same location checkbox should be checked by default', async function () {
    ExtentReport.createStep('Then', 'drop off at same location checkbox should be checked by default');
    try {
        //CheckBox DropOff
        const checkbox = getActionDriver().getElement(HomePage.DROPOFF_CHECKBOX);

        const isChecked = await checkbox.evaluate((node) => node.checked === true);
        console.log('boolean ' + isChecked);
        assert.strictEqual(isChecked, true, 'Drop off checkbox is not checked by default');

        await ExtentReport.passStep(getPage(), 'Drop off checkbox is checked by default');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to validate the drop off checked by default', e);
        throw new Error('Unable to validate the drop off checked by default: ' + e.message, { cause: e });
    }
});

When('user disables drop off at same location', async function () {
    ExtentReport.createStep('When', 'user disables drop off at same location');
    try {
        await getActionDriver().clickUsingJS(HomePage.DROP_CHECKBOX);
        await getActionDriver().waitForVisible(HomePage.DROPOFF_LOCATION);

        await ExtentReport.passStep(getPage(), 'User disabled drop off at same location');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to disable drop off at same location', e);
        throw new Error('Unable to disable drop off at same location: ' + e.message, { cause: e });
    }
});

Then('drop off location field should appear', async function () {
    ExtentReport.createStep('Then', 'drop off location field should appear');
    try {
        await getActionDriver().isEnabled(HomePage.DROPOFF_LOCATION);
        await ExtentReport.passStep(getPage(), 'Drop off location field is displayed');

        await getActionDriver().clickUsingJS(HomePage.DROP_CHECKBOX);
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Drop-off location field not displayed', e);
        throw new Error('Unable to validate the drop off location: ' + e.message, { cause: e });
    }
});

When('user enters valid driver age', async function () {
    ExtentReport.createStep('When', 'user enters valid driver age');
    try {
        //DriverAge
        await getActionDriver().clickUsingJS(HomePage.DRIVER_AGE);
        await getActionDriver().enterTextJS(HomePage.DRIVER_AGE, RunTimeData.driverAge());

        await ExtentReport.passStep(getPage(), 'User entered valid driver age');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to enter driver age', e);
        throw new Error('Unable to enter driver age: ' + e.message, { cause: e });
    }
});

When('user enters valid driver age {string}', async function (age) {
    ExtentReport.createStep('When', 'user enters valid driver age "' + age + '"');
    try {
        //DriverAge
        await getActionDriver().clickUsingJS(HomePage.DRIVER_AGE);
        await getActionDriver().enterTextJS(HomePage.DRIVER_AGE, age);

        await ExtentReport.passStep(getPage(), 'User entered the driver age');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to enter valid driver age', e);
        throw new Error('Unable to enter valid driver age: ' + e.message, { cause: e });
    }
});

When('user searches available cars', async function () {
    ExtentReport.createStep('And', 'user searches available cars');
    try {
        await getActionDriver().clickUsingJS(HomePage.SEARCH_BTN);

        await ExtentReport.passStep(getPage(), 'Search action performed successfully');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Failed to search available cars', e);
        throw new Error('Unable to search available cars: ' + e.message, { cause: e });
    }
});

When('dailyweekly tab is selected', async function () {
    ExtentReport.createStep('When', 'dailyweekly tab is selected');
    try {
        //validate WeeklyTab
        await getActionDriver().isDisplayed(HomePage.DAILY_WEEKLY_TAB);
        await getActionDriver().isSelected(HomePage.DAILY_WEEKLY_TAB);
        await getActionDriver().clickUsingJS(HomePage.DAILY_WEEKLY_TAB);

        await ExtentReport.passStep(getPage(), 'Daily/Weekly tab is selected');
    } catch (e) {
        await ExtentReport.failStep(getPage(), 'Unable to select dailyweekly tab', e);
        throw new Error('Unable to select dailyweekly tab: ' + e.message, { cause: e });
    }
});

// =====================================================================================
// PENDING STEPS
// The Java versions of these steps call ActionDriver methods and HomePage locators that
// were not in the shared files. Port them, then replace "return notPortedYet(...)" with
// the same try / catch pattern used in the steps above.
// =====================================================================================

Then('default pickup and drop dates for monthly booking should be displayed', async function () {
    return notPortedYet('ActionDriver.validateDefaultPickupAndDropDatesForMonth(actualPickupDate, actualDropDate)');
});

Then('default subscription month should be reflected', async function () {
    return notPortedYet('HomePage.EDIT_MONTH_TXT, EDIT_MONTH_BTN, ONE_MONTH_BTN and ActionDriver.validateSelectedDurationMonth()');
});

When('user updates month pickup dates', async function () {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user updates month drop dates', async function () {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user updates subscription month', async function () {
    return notPortedYet('HomePage.EDIT_MONTH_BTN, EDIT_MONTH_TXT and ActionDriver.selectSubscriptionMonth(), validateSelectedDurationMonth()');
});

Then('updated subscription month should be reflected', async function () {
    return notPortedYet('HomePage.EDIT_MONTH_BTN and ActionDriver.verifySelectedMonth(), selectSubscriptionMonth()');
});

Then('car selection page should be displayed', async function () {
    return notPortedYet('HomePage.SELECT_FAV_CAR_TITLE');
});

Then('default pickup and drop dates for dailyweekly booking should be displayed', async function () {
    return notPortedYet('ActionDriver.validateDefaultPickupAndDropDatesForWeek(actualPickupDate, actualDropDate)');
});

When('user updates dailyweekly pickup dates', async function () {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user updates dailyweekly drop dates', async function () {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user enters month pickup date {string} month {string} year {string} time {string}', async function (day, month, year, time) {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user updates month drop date {string} month {string} year {string} time {string}', async function (day, month, year, time) {
    return notPortedYet('ActionDriver.selectDateAndTime(date, month, year, timeSlot)');
});

When('user updates subscription month {string}', async function (months) {
    return notPortedYet('HomePage.EDIT_MONTH_BTN, EDIT_MONTH_TXT and ActionDriver.selectSubscriptionMonth(), validateSelectedDurationMonth()');
});
