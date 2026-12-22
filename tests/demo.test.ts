import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
	await page.goto('/');
	// wait for hydration, so that click handlers are attached
	await expect(page.locator('pre button')).toHaveCount(1);
});

test('demo page renders', async ({ page }) => {
	await expect(page.locator('h1')).toHaveText('dumbo-svelte');
	await expect(page.locator('code.language-asp .hljs-keyword').first()).toBeVisible();
});

test('confirm calls onconfirm and is removed from the page once closed', async ({ page }) => {
	await page.getByRole('button', { name: 'Confirm' }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog).toContainText('Are you sure?');
	await dialog.getByRole('button', { name: 'OK' }).click();
	await expect(page.getByTestId('last-action')).toHaveText('confirmed');
	await expect(page.locator('.modal')).toHaveCount(0);
});

test('alerts do not pile up in the page', async ({ page }) => {
	for (let i = 0; i < 2; i++) {
		await page.getByRole('button', { name: 'Alert', exact: true }).click();
		await page.getByRole('dialog').locator('.modal-action').getByRole('button').click();
		await expect(page.getByTestId('last-action')).toHaveText('alert closed');
		await expect(page.locator('.modal')).toHaveCount(0);
	}
});

test('escape cancels a confirm, also with Keybindings on the page', async ({ page }) => {
	await page.getByRole('button', { name: 'Confirm' }).click();
	await expect(page.getByRole('dialog')).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.getByTestId('last-action')).toHaveText('cancelled');
	await expect(page.locator('.modal')).toHaveCount(0);
});

test('keybindings open an alert', async ({ page }) => {
	await page.locator('h1').click();
	await page.keyboard.press('a');
	await expect(page.getByRole('dialog')).toContainText('Opened with the A key');
});

test('snackbars auto-hide unless autohide is false', async ({ page }) => {
	await page.getByRole('button', { name: 'Bottom right' }).click();
	await page.getByRole('button', { name: 'Sticky' }).click();
	const auto = page.locator('[data-sonner-toast]', { hasText: 'Info snackbar' });
	const sticky = page.locator('[data-sonner-toast]', { hasText: 'Sticky snackbar' });
	await expect(auto).toBeVisible();
	await expect(auto.locator('u')).toHaveText('html');
	await expect(
		page.locator('[data-sonner-toaster][data-y-position="bottom"][data-x-position="left"]')
	).toContainText('Sticky snackbar');
	// default svelte-sonner duration is 4 seconds
	await expect(auto).toHaveCount(0, { timeout: 8000 });
	await expect(sticky).toBeVisible();
});

test('button switch updates the bound value', async ({ page }) => {
	await expect(page.getByTestId('choice')).toHaveText('left');
	await page.getByRole('button', { name: 'Right', exact: true }).click();
	await expect(page.getByTestId('choice')).toHaveText('right');
});

test('snackbars can use an icon component', async ({ page }) => {
	await page.getByRole('button', { name: 'Top left' }).click();
	const toast = page.locator('[data-sonner-toast]', { hasText: 'Icon snackbar' });
	await expect(toast.locator('svg.lucide-smile')).toBeVisible();
});

test('popover shows a text title and a snippet body', async ({ page }) => {
	const popover = page.locator('.dropdown-content');
	await expect(popover).toBeHidden();
	await page.getByText('hover me (popover)').hover();
	await expect(popover).toBeVisible();
	await expect(popover.locator('.card-title')).toHaveText('Popover title');
	await expect(popover.locator('em')).toHaveText('Popover');
	await expect(popover).toContainText('Popover body');
});

test('popover opens on keyboard focus', async ({ page }) => {
	await page.getByRole('button', { name: 'hover me (popover)' }).focus();
	await expect(page.locator('.dropdown-content')).toBeVisible();
});

test('tooltip shows its value', async ({ page }) => {
	const tooltip = page.locator('.tooltip-content', { hasText: 'A tooltip' });
	await expect(tooltip).toHaveCSS('opacity', '0');
	await page.getByText('hover me (tooltip)').hover();
	await expect(tooltip).toHaveCSS('opacity', '1');
});

test('latex is rendered with KaTeX', async ({ page }) => {
	await expect(page.getByTestId('latex').locator('.katex')).toHaveCount(2);
});

test('internal links are plain links; Alt+click opens a new tab', async ({ page }) => {
	const home = page.locator('.breadcrumbs a', { hasText: 'home' });
	const [popup] = await Promise.all([
		page.waitForEvent('popup'),
		home.click({ modifiers: ['Alt'] })
	]);
	await expect(popup).toHaveURL(/localhost:4173\/$/);
	await expect(page).toHaveURL(/localhost:4173\/$/);
});
