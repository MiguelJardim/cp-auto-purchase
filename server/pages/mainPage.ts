import { Page } from "playwright";

export async function openCpHomepageAndHandleCookies(
  page: Page
): Promise<void> {
  await page.goto("https://www.cp.pt/pt");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(2000);

  // Dismiss cookie banner if present (reject all)
  const rejectCookiesButton = page.locator(
    'button[id="onetrust-reject-all-handler"]'
  );
  try {
    if ((await rejectCookiesButton.count()) > 0) {
      await rejectCookiesButton.click({ timeout: 2000 }).catch(() => {});
    }
  } catch {}

  await page.waitForTimeout(2000);
}

export async function searchForTrains(
  page: Page,
  from: string,
  to: string,
  date: string
): Promise<void> {
  await page.getByPlaceholder("Origem").fill(from);
  await page.getByRole("option").click();

  await page.getByPlaceholder("Destino").fill(to);
  await page.getByRole("option").click();

  await page.locator('input[id="ida"]').fill(date);

  await page.getByRole("button", { name: "Pesquisar" }).click();
}
