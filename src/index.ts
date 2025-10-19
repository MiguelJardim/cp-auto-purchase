import { chromium } from 'playwright';

async function main(): Promise<void> {
	const browser = await chromium.launch({ headless: false, args: ["--start-maximized"] });
	const context = await browser.newContext({ locale: 'pt-PT', viewport: null });
	const page = await context.newPage();
	await page.goto('https://www.cp.pt');
	await page.waitForLoadState('domcontentloaded');
	// Keep the page open briefly for visibility
	await page.waitForTimeout(3000);
	await browser.close();
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
