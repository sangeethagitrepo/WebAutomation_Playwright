// Cucumber configuration - the equivalent of TestRunner.java (@CucumberOptions).
// Run with:  npm test
// Run other tags without editing this file:  TAGS="@test" npm test

module.exports = {
    default: {
        // features
        paths: ['src/test/resources/features/**/*.feature'],

        // glue
        require: [
            'src/test/hooks/**/*.js',
            'src/test/stepdefinitions/**/*.js'
        ],

        // plugin
        format: [
            'progress',
            'html:target/cucumber-reports/cucumber.html',
            'json:target/cucumber-reports/cucumber.json'
        ],

        dryRun: false,

        // "@pending" scenarios need locators/methods that are not ported yet (see README.md)
        tags: process.env.TAGS || '@home and not @pending'
    }
};
