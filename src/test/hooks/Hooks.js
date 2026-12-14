const { BeforeAll, Before, After, AfterAll, Status, setDefaultTimeout } = require('@cucumber/cucumber');
const BaseClass = require('../../main/base/BaseClass');
const ActionDriver = require('../../main/actiondriver/ActionDriver');
const ExtentReport = require('../../main/reports/ExtentReport');

// Cucumber's default step timeout is only 5 seconds, so it is raised from config.properties
BaseClass.loadFrameworkConfig();
setDefaultTimeout(parseInt(ActionDriver.getProperty('stepTimeout') || '180', 10) * 1000);

BeforeAll(function () {
    BaseClass.loadFrameworkConfig();
});

Before(function (scenario) {
    ExtentReport.initReport();
    const featureName = getFeatureName(scenario);

    ExtentReport.startFeature(featureName);
    ExtentReport.startScenario(scenario.pickle.name);
    ExtentReport.addTags(scenario.pickle.tags.map((tag) => tag.name));
});

After(async function (scenario) {
    const status = scenario.result ? scenario.result.status : Status.UNKNOWN;
    if (status === Status.FAILED) {
        // first line of the failure reason, for example "Error: Unable to validate ..."
        const reason = String(scenario.result.message || 'see the failed step').split('\n')[0];
        ExtentReport.failScenario(new Error(reason));
    } else if (status === Status.PASSED) {
        ExtentReport.passScenario();
    } else {
        // PENDING, SKIPPED, UNDEFINED, AMBIGUOUS
        ExtentReport.skipScenario(String(status).toLowerCase());
    }
    await BaseClass.quitDriver();
    ExtentReport.flush();
});

// Runs once after all tests
AfterAll(function () {
    ExtentReport.flush();
    if (ExtentReport.getReportPath() !== null) {
        console.log('\nReport : ' + ExtentReport.getReportPath());
    }
});

function getFeatureName(scenario) {
    try {
        return scenario.gherkinDocument.feature.name.trim() || 'Feature';
    } catch (e) {
        return 'Feature';
    }
}
