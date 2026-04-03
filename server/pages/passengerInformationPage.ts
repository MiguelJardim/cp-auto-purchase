import { Page } from "playwright";
import { config } from "../config";

export async function fillPassengerInformation(page: Page): Promise<void> {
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
  await page.getByRole("button", { name: "Avançar para pagamento" }).click();

  await page.getByRole("button", { name: "Confirmar" }).click();
}
