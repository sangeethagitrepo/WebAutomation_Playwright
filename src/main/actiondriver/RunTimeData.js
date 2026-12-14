const ActionDriver = require('./ActionDriver');

// NOTE: RunTimeData.java was not shared, so this class is rebuilt from how HomeTest.java
// uses it: static getters that read test data from config.properties, plus a singleton
// that stores values captured while a scenario is running.
class RunTimeData {

    static instance = null;

    constructor() {
        this.subscribeMonth = null;
    }

    static getInstance() {
        if (RunTimeData.instance === null) {
            RunTimeData.instance = new RunTimeData();
        }
        return RunTimeData.instance;
    }

    // ================= Values captured at run time =================
    getSubscribeMonth() {
        return this.subscribeMonth;
    }

    setSubscribeMonth(subscribeMonth) {
        this.subscribeMonth = subscribeMonth;
    }

    // ================= Monthly input data =================
    static pickuplocation() { return ActionDriver.getProperty('pickuplocation'); }
    static droplocation() { return ActionDriver.getProperty('droplocation'); }
    static driverAge() { return ActionDriver.getProperty('driverage'); }
    static defaultmonth() { return ActionDriver.getProperty('defaultmonth'); }
    static selectmonth() { return ActionDriver.getProperty('selectmonth'); }

    // ================= Daily/Weekly input data =================
    static defaultday() { return ActionDriver.getProperty('defaultday'); }

    // ================= Month pickup date =================
    static monthpickupDate() { return ActionDriver.getProperty('monthpickupdate'); }
    static monthpickupMonth() { return ActionDriver.getProperty('monthpickupmonth'); }
    static monthpickupYear() { return ActionDriver.getProperty('monthpickupyear'); }
    static monthpickupTimeSlot() { return ActionDriver.getProperty('monthpickuptimeslot'); }

    // ================= Month drop date =================
    static monthdropDate() { return ActionDriver.getProperty('monthdropdate'); }
    static monthdropMonth() { return ActionDriver.getProperty('monthdropmonth'); }
    static monthdropYear() { return ActionDriver.getProperty('monthdropyear'); }
    static monthdropTimeSlot() { return ActionDriver.getProperty('monthdroptimeslot'); }

    // ================= Daily/Weekly pickup date =================
    static weekpickupDate() { return ActionDriver.getProperty('weekpickupdate'); }
    static weekpickupMonth() { return ActionDriver.getProperty('weekpickupmonth'); }
    static weekpickupYear() { return ActionDriver.getProperty('weekpickupyear'); }
    static weekpickupTimeSlot() { return ActionDriver.getProperty('weekpickuptimeslot'); }

    // ================= Daily/Weekly drop date =================
    static weekdropDate() { return ActionDriver.getProperty('weekdropdate'); }
    static weekdropMonth() { return ActionDriver.getProperty('weekdropmonth'); }
    static weekdropYear() { return ActionDriver.getProperty('weekdropyear'); }
    static weekdropTimeSlot() { return ActionDriver.getProperty('weekdroptimeslot'); }
}

module.exports = RunTimeData;
