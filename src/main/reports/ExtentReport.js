const fs = require('fs');
const path = require('path');

// Playwright/JavaScript replacement for the Java ExtentReport class.
// ExtentReports has no JavaScript version, so this class keeps the same method names
// and writes its own single-file HTML report to test-output/<dd_MM_yyyy>/.

let report = null;            // { startTime, systemInfo, features }
let currentFeature = null;
let currentScenario = null;
let currentStep = null;
let failedScenarios = [];
let isFailed = false;
let timestampReport = null;   // test-output/<date>/<project>_<timestamp>.html
let indexReport = null;       // test-output/<date>/jenkins-report.html (always the latest run)
let screenshotOnPass = true;
let screenshotQuality = 50;
let projectName = 'SelfDrive';

class ExtentReport {

    static markTestFailed() {
        isFailed = true;
    }

    static isTestFailed() {
        return isFailed;
    }

    static initReport() {
        if (report === null) {
            // required here (not at the top) because ActionDriver also uses ExtentReport
            const ActionDriver = require('../actiondriver/ActionDriver');
            const BrowserFactory = require('../base/BrowserFactory');

            const now = new Date();
            const baseDir = path.join(process.cwd(), 'test-output');
            isFailed = false;

            const currentDate = formatDate(now);
            const reportDir = path.join(baseDir, currentDate);
            fs.mkdirSync(reportDir, { recursive: true });

            projectName = ActionDriver.getProperty('project') || 'SelfDrive';
            const timestamp = formatDate(now) + '_' + formatTime(now);
            timestampReport = path.join(reportDir, projectName + '_' + timestamp + '.html');
            indexReport = path.join(reportDir, 'jenkins-report.html');

            screenshotOnPass = String(ActionDriver.getProperty('screenshotOnPass')).toLowerCase() !== 'false';
            const quality = parseInt(ActionDriver.getProperty('screenshotQuality') || '50', 10);
            screenshotQuality = Number.isNaN(quality) ? 50 : Math.min(100, Math.max(1, quality));

            report = {
                startTime: now,
                timestamp,
                systemInfo: [
                    ['Framework', 'Playwright + Cucumber (JavaScript)'],
                    ['Tester', ActionDriver.getProperty('tester') || ''],
                    ['Browser', BrowserFactory.browser + (BrowserFactory.headless ? ' (headless)' : '')],
                    ['Environment', ActionDriver.getProperty('environment') || ''],
                    ['URL', BrowserFactory.url || '']
                ],
                features: []
            };
        }
        return report;
    }

    static startFeature(featureName) {
        ExtentReport.initReport();
        if (currentFeature === null || currentFeature.name !== featureName) {
            currentFeature = { name: featureName, scenarios: [] };
            report.features.push(currentFeature);
        }
    }

    static startScenario(scenarioName) {
        currentScenario = { name: scenarioName, tags: [], status: null, message: '', steps: [] };
        currentStep = null;
        currentFeature.scenarios.push(currentScenario);
    }

    static addTags(tags) {
        for (const tag of tags) {
            currentScenario.tags.push(tag);
        }
    }

    // keyword: Given / When / Then / And
    static createStep(keyword, stepText) {
        currentStep = { keyword, text: stepText, logs: [] };
        currentScenario.steps.push(currentStep);
    }

    static passScenario() {
        currentScenario.status = 'pass';
        currentScenario.message = 'Scenario Passed';
    }

    // Used for scenarios that end as pending / skipped / undefined
    static skipScenario(reason) {
        currentScenario.status = 'skip';
        currentScenario.message = 'Scenario ' + (reason || 'Skipped');
    }

    // passStep(page, message)                    -> message + screenshot
    // passStep(page, label, expected, actual)    -> label + expected/actual + screenshot
    static async passStep(page, message, expected, actual) {
        if (currentStep === null) {
            return;
        }
        const log = { status: 'pass', message };
        if (expected !== undefined) {
            log.expected = expected;
            log.actual = actual;
        }
        if (screenshotOnPass) {
            log.screenshot = await takeScreenshot(page);
        }
        currentStep.logs.push(log);
    }

    static failScenario(error) {
        isFailed = true;
        failedScenarios.push(currentScenario.name);
        currentScenario.status = 'fail';
        currentScenario.message = 'Scenario Failed : ' + errorMessage(error);
    }

    // failStep(page, message)          -> message + screenshot
    // failStep(page, message, error)   -> message + exception + screenshot
    static async failStep(page, message, error) {
        isFailed = true;
        if (currentStep === null) {
            return;
        }
        const log = { status: 'fail', message };
        if (error !== undefined) {
            log.error = errorMessage(error);
        }
        log.screenshot = await takeScreenshot(page);
        currentStep.logs.push(log);
    }

    static getFailedScenarios() {
        return failedScenarios;
    }

    static getReportPath() {
        return timestampReport;
    }

    static flush() {
        if (report !== null) {
            const html = renderReport();
            fs.writeFileSync(timestampReport, html, 'utf8');
            fs.writeFileSync(indexReport, html, 'utf8');
        }
    }
}

// ================= Helpers =================

async function takeScreenshot(page) {
    try {
        if (!page || page.isClosed()) {
            return null;
        }
        // JPEG keeps the report small (PNG screenshots made the Java reports hundreds of MB)
        const buffer = await page.screenshot({ type: 'jpeg', quality: screenshotQuality });
        return 'data:image/jpeg;base64,' + buffer.toString('base64');
    } catch (e) {
        return null;
    }
}

// Message of the error followed by the messages of its causes (root cause last)
function errorMessage(error) {
    const messages = [];
    let current = error;
    while (current !== undefined && current !== null && messages.length < 6) {
        const text = String(current.message ? current.message : current).trim();
        if (!messages.some((message) => message.includes(text))) {
            messages.push(text);
        }
        current = current.cause;
    }
    // remove terminal colour codes that Playwright adds to its messages
    return messages.join('\nCaused by: ').replace(/\u001b\[[0-9;]*m/g, '');
}

function pad(number) {
    return String(number).padStart(2, '0');
}

function formatDate(date) {       // dd_MM_yyyy
    return pad(date.getDate()) + '_' + pad(date.getMonth() + 1) + '_' + date.getFullYear();
}

function formatTime(date) {       // HH_mm_ss
    return pad(date.getHours()) + '_' + pad(date.getMinutes()) + '_' + pad(date.getSeconds());
}

function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function stepStatus(step) {
    return step.logs.some((log) => log.status === 'fail') ? 'fail' : 'pass';
}

function featureStatus(feature) {
    if (feature.scenarios.some((scenario) => scenario.status === 'fail')) {
        return 'fail';
    }
    if (feature.scenarios.length > 0 && feature.scenarios.every((scenario) => scenario.status === 'skip')) {
        return 'skip';
    }
    return 'pass';
}

function renderLog(log) {
    let html = '<div class="log ' + log.status + '">';
    html += '<div class="log-title">' + escapeHtml(log.message) + '</div>';
    if (log.expected !== undefined) {
        html += '<div class="kv"><b>Expected:</b> <span class="expected">' + escapeHtml(log.expected) + '</span></div>';
        html += '<div class="kv"><b>Actual:</b> <span class="actual">' + escapeHtml(log.actual) + '</span></div>';
    }
    if (log.error) {
        html += '<pre class="error">Exception: ' + escapeHtml(log.error) + '</pre>';
    }
    if (log.screenshot) {
        html += '<img class="shot" src="' + log.screenshot + '" alt="screenshot" title="Click to enlarge"/>';
    }
    return html + '</div>';
}

function renderStep(step) {
    const status = stepStatus(step);
    let html = '<div class="step">';
    html += '<div class="step-title"><span class="dot ' + status + '"></span>'
        + '<span class="keyword">' + escapeHtml(step.keyword) + '</span> ' + escapeHtml(step.text) + '</div>';
    html += step.logs.map(renderLog).join('');
    return html + '</div>';
}

function renderScenario(scenario) {
    const status = scenario.status || 'skip';
    let html = '<details class="scenario ' + status + '"' + (status === 'fail' ? ' open' : '') + '>';
    html += '<summary><span class="badge ' + status + '">' + status.toUpperCase() + '</span> '
        + escapeHtml(scenario.name)
        + scenario.tags.map((tag) => ' <span class="tag">' + escapeHtml(tag) + '</span>').join('')
        + '</summary>';
    html += scenario.steps.map(renderStep).join('');
    if (scenario.message) {
        html += '<div class="scenario-result ' + status + '">' + escapeHtml(scenario.message) + '</div>';
    }
    return html + '</details>';
}

function renderFeature(feature) {
    const status = featureStatus(feature);
    let html = '<details class="feature" open>';
    html += '<summary><span class="badge ' + status + '">' + status.toUpperCase() + '</span> Feature: '
        + escapeHtml(feature.name) + '</summary>';
    html += feature.scenarios.map(renderScenario).join('');
    return html + '</details>';
}

function renderReport() {
    const scenarios = report.features.flatMap((feature) => feature.scenarios);
    const steps = scenarios.flatMap((scenario) => scenario.steps);
    const count = (list, status) => list.filter((item) => item === status).length;
    const scenarioStatuses = scenarios.map((scenario) => scenario.status || 'skip');
    const stepStatuses = steps.map(stepStatus);
    const durationSeconds = Math.round((Date.now() - report.startTime.getTime()) / 1000);
    const title = projectName + '_' + report.timestamp + ' Execution Report';

    const cards = [
        ['Features', report.features.length, ''],
        ['Scenarios passed', count(scenarioStatuses, 'pass'), 'pass'],
        ['Scenarios failed', count(scenarioStatuses, 'fail'), 'fail'],
        ['Scenarios skipped', count(scenarioStatuses, 'skip'), 'skip'],
        ['Steps passed', count(stepStatuses, 'pass'), 'pass'],
        ['Steps failed', count(stepStatuses, 'fail'), 'fail'],
        ['Duration', durationSeconds + ' s', '']
    ].map(([label, value, status]) =>
        '<div class="card ' + status + '"><div class="card-value">' + value + '</div>'
        + '<div class="card-label">' + label + '</div></div>').join('');

    const systemInfo = report.systemInfo.map(([key, value]) =>
        '<tr><th>' + escapeHtml(key) + '</th><td>' + escapeHtml(value) + '</td></tr>').join('');

    const failed = failedScenarios.length === 0 ? '' :
        '<h2>Failed scenarios</h2><ul class="failed-list">'
        + failedScenarios.map((name) => '<li>' + escapeHtml(name) + '</li>').join('') + '</ul>';

    return '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"/>'
        + '<meta name="viewport" content="width=device-width, initial-scale=1"/>'
        + '<title>' + escapeHtml(title) + '</title><style>' + STYLE + '</style></head><body>'
        + '<header><h1>' + escapeHtml(projectName) + ' Execution Report</h1>'
        + '<div class="sub">Execution: ' + escapeHtml(report.timestamp) + '</div></header>'
        + '<main>'
        + '<section class="cards">' + cards + '</section>'
        + '<h2>System information</h2><table class="info">' + systemInfo + '</table>'
        + failed
        + '<h2>Tests</h2>' + report.features.map(renderFeature).join('')
        + '</main>'
        + '<div id="overlay"><img id="overlay-img" alt="screenshot"/></div>'
        + '<script>' + SCRIPT + '</script></body></html>';
}

const STYLE = `
*{box-sizing:border-box}
body{margin:0;font-family:-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:14px;color:#222;background:#f4f5f7}
header{background:#1f2937;color:#fff;padding:16px 24px}
header h1{margin:0;font-size:20px}
.sub{opacity:.8;font-size:13px;margin-top:4px}
main{max-width:1100px;margin:0 auto;padding:16px 24px 40px}
h2{font-size:16px;margin:24px 0 10px}
.cards{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}
.card{flex:1 1 130px;background:#fff;border-radius:8px;padding:12px 14px;border-top:4px solid #9ca3af}
.card.pass{border-top-color:#28a745}.card.fail{border-top-color:#dc3545}.card.skip{border-top-color:#f0ad4e}
.card-value{font-size:22px;font-weight:700}
.card-label{font-size:12px;color:#555;margin-top:2px}
table.info{border-collapse:collapse;background:#fff;border-radius:8px;overflow:hidden}
table.info th,table.info td{text-align:left;padding:8px 14px;border-bottom:1px solid #eee;word-break:break-all}
table.info th{width:160px;color:#555;font-weight:600}
.failed-list{background:#fff5f5;border-left:5px solid #dc3545;border-radius:8px;margin:0;padding:10px 10px 10px 30px}
details.feature{background:#fff;border-radius:8px;padding:10px 14px;margin-bottom:14px}
details.feature>summary{font-size:15px;font-weight:700;cursor:pointer;padding:4px 0}
details.scenario{border:1px solid #e5e7eb;border-radius:8px;margin:10px 0;padding:8px 12px}
details.scenario>summary{font-weight:600;cursor:pointer}
.badge{display:inline-block;font-size:11px;font-weight:700;color:#fff;border-radius:4px;padding:2px 6px;margin-right:6px}
.badge.pass{background:#28a745}.badge.fail{background:#dc3545}.badge.skip{background:#f0ad4e}
.tag{display:inline-block;font-size:11px;font-weight:400;background:#eef2ff;color:#3730a3;border-radius:10px;padding:1px 8px;margin-left:4px}
.step{margin:12px 0 0;padding-left:4px}
.step-title{font-weight:700;color:#000;margin-bottom:6px}
.keyword{color:#1d4ed8}
.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px}
.dot.pass{background:#28a745}.dot.fail{background:#dc3545}
.log{padding:10px;border-radius:8px;margin:0 0 8px 18px}
.log.pass{background:#f6fff6;border-left:5px solid #28a745}
.log.fail{background:#fff5f5;border-left:5px solid #dc3545}
.log-title{font-weight:700;margin-bottom:6px}
.log.pass .log-title{color:#155724}.log.fail .log-title{color:#721c24}
.kv{font-size:13px;margin-bottom:6px}
.expected{color:#2e7d32}.actual{color:#1565c0}
pre.error{white-space:pre-wrap;word-break:break-word;color:#a94442;font-size:12px;margin:0 0 8px;max-height:260px;overflow:auto}
img.shot{width:300px;max-width:100%;border-radius:6px;border:1px solid #ccc;cursor:zoom-in;display:block}
.log.fail img.shot{border:2px solid #dc3545}
.scenario-result{margin:12px 0 4px;font-weight:600}
.scenario-result.pass{color:#155724}.scenario-result.fail{color:#721c24}.scenario-result.skip{color:#8a6d3b}
#overlay{display:none;position:fixed;inset:0;background:rgba(0,0,0,.85);align-items:center;justify-content:center;cursor:zoom-out;z-index:10}
#overlay.show{display:flex}
#overlay img{max-width:95%;max-height:95%}
`;

const SCRIPT = `
var overlay=document.getElementById('overlay'),overlayImg=document.getElementById('overlay-img');
document.addEventListener('click',function(e){
  if(e.target.classList&&e.target.classList.contains('shot')){overlayImg.src=e.target.src;overlay.classList.add('show');}
  else if(overlay.classList.contains('show')){overlay.classList.remove('show');overlayImg.removeAttribute('src');}
});
`;

module.exports = ExtentReport;
