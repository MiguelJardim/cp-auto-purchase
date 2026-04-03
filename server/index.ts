import { chromium } from "playwright";
import { openCpHomepageAndHandleCookies, searchForTrains } from "./pages/mainPage";
import { loginAs } from "./pages/loginPage";
import { selectTrain } from "./pages/searchResultsPage";
import { fillPassengerInformation } from "./pages/passengerInformationPage";
import { config } from "./config";

async function main(): Promise<void> {
  const browser = await chromium.launch({
    headless: process.env.HEADLESS === "true",
    args: ["--start-maximized"],
  });
  const context = await browser.newContext({ locale: "pt-PT", viewport: null });
  const page = await context.newPage();

  await openCpHomepageAndHandleCookies(page);

  await loginAs(page, config.login.email, config.login.password);

  await searchForTrains(
    page,
    config.search.from,
    config.search.to,
    config.search.date
  );

  await selectTrain(page, config.train.departureTime);

  await fillPassengerInformation(page);

  // Keep the page open briefly for visibility
  await page.waitForTimeout(10000);
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
