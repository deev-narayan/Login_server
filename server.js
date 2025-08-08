const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const { Builder, By, Key, until } = require("selenium-webdriver");

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post("/scrape", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: "Missing credentials" });
    }

    let driver = await new Builder().forBrowser('chrome').build();

    try {
        await driver.get('https://bbau.samarth.edu.in/index.php/site/login');

        await driver.wait(until.elementLocated(By.id('loginform-username')), 15000);
        await driver.findElement(By.id('loginform-username')).sendKeys(username); // ✅ dynamic

        await driver.wait(until.elementLocated(By.id('loginform-password')), 15000);
        await driver.findElement(By.id('loginform-password')).sendKeys(password); // ✅ dynamic

        await driver.wait(until.elementLocated(By.xpath('//button[@name="login-button"]')), 15000);
        await driver.findElement(By.xpath('//button[@name="login-button"]')).click();

        await driver.wait(until.urlContains('dashboard'), 15000);
        await driver.sleep(3000);

        await driver.get('https://bbau.samarth.edu.in/index.php/vidhyarthi/profile/index');
        await driver.wait(until.urlContains('profile'), 15000);
        await driver.sleep(3000);

        // Sample: just get the entire HTML for now
        const pageSource = await driver.getPageSource();
        res.status(200).send(pageSource); // or scrape specific info if needed

    } catch (error) {
        console.error('Selenium error:', error);
        res.status(500).json({ error: "Scraping failed", details: error.toString() });
    } finally {
        await driver.quit();
    }
});

app.listen(3000, () => {
    console.log("Server listening on port 3000");
});
