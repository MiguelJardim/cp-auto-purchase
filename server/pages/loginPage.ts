import { Page } from "playwright";
import { openCpHomepageAndHandleCookies } from "./mainPage";

export async function loginAs(
  page: Page,
  username: string,
  password: string
): Promise<void> {
  await page.getByRole("button", { name: "myCP profile" }).click();

  await page
    .getByPlaceholder("Introduza o seu endereço de email")
    .fill(username);
  await page.getByPlaceholder("Introduza a sua palavra-passe").fill(password);

  await page.waitForTimeout(2000);
  await page.getByRole("button", { name: "Entrar agora" }).click();

  await page.waitForTimeout(2000);
  await openCpHomepageAndHandleCookies(page);
}
