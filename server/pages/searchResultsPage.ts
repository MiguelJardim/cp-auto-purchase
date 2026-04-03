import { Page } from "playwright";

export async function selectTrain(
  page: Page,
  departureTime: string
): Promise<void> {
  await page.waitForSelector(
    'div[class*="search-results-page__results-list__result-item"]',
    { timeout: 10000 }
  );

  const trainDivs = page.locator(
    'div[class*="search-results-page__results-list__result-item"]'
  );

  await trainDivs.first().waitFor({ state: "visible", timeout: 5000 });

  const count = await trainDivs.count();

  let trainToPurchaseDiv = null;
  for (let i = 0; i < count; i++) {
    const trainDiv = trainDivs.nth(i);
    const matchingSpan = trainDiv.locator(
      'div.departure-time span:text-is("' + departureTime + '")'
    );
    if ((await matchingSpan.count()) > 0) {
      trainToPurchaseDiv = trainDiv;
      break;
    }
  }
  if (trainToPurchaseDiv != null) {
    await trainToPurchaseDiv
      .getByRole("button", { name: "Selecionar ida" })
      .click();
  }

  await page.getByRole("button", { name: "Comprar" }).click();

  await page.locator(".custom-checkbox").click();
  await page.getByRole("button", { name: "Avançar para compra" }).click();
}
