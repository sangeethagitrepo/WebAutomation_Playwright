const HomePage = require('./HomePage');

class PageManager {

    constructor(page) {
        this.page = page;
        this.homePage = null;
    }

    getHomePage() {
        if (this.homePage === null) {
            this.homePage = new HomePage(this.page);
        }
        return this.homePage;
    }
}

module.exports = PageManager;
