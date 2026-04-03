import { chromium, type Page } from "playwright";
import { openCpHomepageAndHandleCookies, searchForTrains } from "./pages/mainPage";
import { loginAs } from "./pages/loginPage";
import { selectTrain } from "./pages/searchResultsPage";
import { config } from "./config";

async function fillPassengerInfoWithoutPayment(page: Page): Promise<void> {
  await page
    .getByRole("combobox", { name: "Documento de identificação *" })
    .click();
  await page.getByRole("option", { name: "Cartão de Cidadão" }).click();
  await page
    .getByRole("textbox", { name: "Número do documento de" })
    .fill(config.passenger.citizenCardNumber);

  await page.getByRole("combobox", { name: "Desconto *" }).click();
  await page.getByRole("option", { name: "Passe Ferroviário Verde" }).click();

  await page
    .getByRole("textbox", { name: "Informação adicional *" })
    .fill(config.passenger.cpCardNumber);
  await page.getByRole("button", { name: "Avançar" }).click();

  await page.waitForTimeout(1000);
  await page.getByRole("button", { name: "Avançar" }).click();
  // Stop here — payment step left for manual completion
}

export interface PurchaseParams {
  from: string;
  to: string;
  date: string;
  departureTime: string;
}

export async function runPurchase(params: PurchaseParams): Promise<void> {
  const browser = await chromium.launch({
    headless: process.env.HEADLESS === "true",
    args: ["--start-maximized", "--no-sandbox", "--disable-setuid-sandbox"],
  });

  const context = await browser.newContext({ locale: "pt-PT", viewport: null });
  const page = await context.newPage();

  try {
    await openCpHomepageAndHandleCookies(page);
    await loginAs(page, config.login.email, config.login.password);
    await searchForTrains(page, params.from, params.to, params.date);
    await selectTrain(page, params.departureTime);
    await fillPassengerInfoWithoutPayment(page);

    // Keep browser open for 10 min so the user can complete payment manually
    await page.waitForTimeout(10 * 60 * 1000);
  } finally {
    await browser.close();
  }
}
