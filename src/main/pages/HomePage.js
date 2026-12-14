const ActionDriver = require('../actiondriver/ActionDriver');

class HomePage {

    constructor(page) {
        this.page = page;
        this.actionDriver = new ActionDriver(page);
    }

    //Home
    static LOGO = "xpath==//a[contains(@class,'navbar-brand')]//img";
    static HOME_MENU = "xpath==//span[normalize-space()='Home']";
    static SERVICES_MENU = "xpath==//span[normalize-space()='Services']";
    static HOW_IT_WORKS = "xpath==//span[normalize-space()='How it Works']";
    static FAQ_MENU = "xpath==//span[normalize-space()='FAQ']";
    static ABOUT_US_MENU = "xpath==//span[normalize-space()='About Us']";
    static CONTACT_US_MENU = "xpath==//span[normalize-space()='Contact Us']";
    static MONTHLY_TAB = "xpath==//a[@id='microLeaseBooking']";
    static DAILY_WEEKLY_TAB = "xpath==//a[@id='expressBooking']";
    static PICKUP_LOCATION = "xpath==//input[@id='txt_pickup_location']";
    static GOOGLE_LOCATION = "xpath==(//div[contains(@class,'pac-item')])[1]";
    static HID_PICKUP_LOCATION = "xpath==//input[@id='hid_pickup_location']";
    static PICKUP_DATE = "xpath==//span[@id='dw_pick_up_selected_date']";
    static PICKUP_TIME = "xpath==//span[@id='dw_pick_up_selected_time']";
    static DRIVER_AGE_LABEL = "xpath==//label[contains(text(),'Driver')]";
    static DROP_DATE = "xpath==//span[@id='dw_drop_off_selected_date']";
    static DROP_TIME = "xpath==//span[@id='dw_drop_off_selected_time']";
    static DROPOFF_CHECKBOX = "xpath==(//input[@name='chk_dropoff_location'])[1]";
    static DROP_CHECKBOX = "xpath==(//label[contains(@class,'customeChkBox')])[1]";
    static DROPOFF_LOCATION = "xpath==//input[@id='txt_dropoff_location']";
    static DRIVER_AGE = "xpath==//input[@id='txt_driver_age']";
    static SEARCH_BTN = "xpath==//button[normalize-space()='Search']";
    static HOME_BANNER = "xpath==//div[contains(@class,'owl-item')]//img";
    static MAINBANNER_PREV = "xpath==//button[contains(@class,'owl-prev')]";
    static MAINBANNER_NEXT = "xpath==//button[contains(@class,'owl-next')]";

    //calender
    // TODO: HomeTest.java also uses the locators below, but they were not in the shared
    // HomePage.java. Add them here in the same "type==value" format, then finish the
    // pending steps in src/test/stepdefinitions/HomeTest.js:
    //   EDIT_MONTH_TXT, EDIT_MONTH_BTN, ONE_MONTH_BTN, SELECT_FAV_CAR_TITLE
}

module.exports = HomePage;
