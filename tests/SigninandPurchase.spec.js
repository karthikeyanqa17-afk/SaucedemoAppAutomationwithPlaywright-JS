import { test, expect } from '@playwright/test';
import users from '../test-data/users.json' with { type: 'json' };

test.skip('Login with First User from JSON', async ({ page }) => {

    // 1. Base URL open panrathu
    const baseUrl = 'https://sauce-demo.myshopify.com/';
    await page.goto(baseUrl);
    await expect.soft(page).toHaveURL(baseUrl);
    console.log('1. Navigated to Base URL:', page.url());

    // 2. Login link click panrathu (getByRole - link)
    const loginLink = page.getByRole('link', { name: 'Log In' });
    await expect.soft(loginLink).toBeVisible();
    await loginLink.click();
    console.log('2. Clicked on Log In link');

    // 3. Login page URL soft assertion
    const loginUrl = 'https://sauce-demo.myshopify.com/account/login';
    await expect.soft(page).toHaveURL(loginUrl);
    console.log('3. Moved to Login Page URL:', page.url());

    // 4. JSON file-la first user (i = 0) mattum eduthu login panrathu
    for (let i = 0; i < 1; i++) {
        const user = users[i];

        const emailInput = page.getByLabel('Email Address');
        await expect.soft(emailInput).toBeVisible();
        await emailInput.fill(user.email);
        console.log('4. Email filled:', user.email);

        const passwordInput = page.getByLabel('Password');
        await expect.soft(passwordInput).toBeVisible();
        await passwordInput.fill(user.password);
        console.log('5. Password filled successfully');

        const signInBtn = page.getByRole('button', { name: 'Sign In' });
        await expect.soft(signInBtn).toBeEnabled();
        await signInBtn.click();
        console.log('6. Clicked on Sign In button');
    }

    // 5. Login aanathuku aprm Home URL soft assertion
    await expect.soft(page).toHaveURL(baseUrl);
    console.log('7. After Login Current URL:', page.url());

});

test('Step 1 & 2: Catalog Sold Out Check & Select Available Product', async ({ page }) => {
test.setTimeout(100000); 
    // --- STEP 1: Home -> Catalog ---
    const baseUrl = 'https://sauce-demo.myshopify.com/';
    await page.goto(baseUrl);
    await expect.soft(page).toHaveURL(baseUrl);
    console.log('1. Opened Base URL:', page.url());

    const catalogLink = page.getByRole('link', { name: 'Catalog' });
    await expect.soft(catalogLink).toBeVisible();
    await catalogLink.click();
    console.log('2. Clicked on Catalog link');

    const catalogUrl = 'https://sauce-demo.myshopify.com/collections/all';
    await expect.soft(page).toHaveURL(catalogUrl);
    await expect.soft(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    console.log('3. Moved to Catalog Page:', page.url());

    // --- STEP 2: for loop + if/else (Sold Out vs Available) ---
    const productCards = page.locator('section.product-grid a');
    const totalProducts = await productCards.count();
    console.log('4. Total Products Found:', totalProducts);

    let firstAvailableIndex = -1;
    let selectedProductName = '';

    for (let i = 0; i < totalProducts; i++) {
        const card = productCards.nth(i);
        const name = (await card.locator('h3').innerText()).trim();
        const price = (await card.locator('h4').innerText()).trim();
        const isSoldOut = await card.locator('.sold-out').isVisible();

        if (isSoldOut) {
            console.log(`   [SKIP] ${i + 1}. ${name} (${price}) -> Sold Out`);
        } else {
            console.log(`   [AVAILABLE] ${i + 1}. ${name} (${price})`);

            // முதல் Available ப்ராடக்ட்டோட index-ஐ மட்டும் சேவ் பண்ணிக்கிறோம்
            if (firstAvailableIndex === -1) {
                firstAvailableIndex = i;
                selectedProductName = name;
            }
        }
    }

    // Available ப்ராடக்ட் கிடைச்சதும் அதை கிளிக் பண்றோம்
    if (firstAvailableIndex !== -1) {
        const targetCard = productCards.nth(firstAvailableIndex);
        await expect.soft(targetCard).toBeVisible();
        await targetCard.click();
        console.log(`5. Clicked Available Product: ${selectedProductName}`);
    }

    // Product Detail Page லோட் ஆச்சானு Soft Assertion
    await expect.soft(page.getByRole('heading', { name: selectedProductName })).toBeVisible();
    console.log('6. Navigated to Product Detail Page:', page.url());

    // --- STEP 3: Select Size 'M', Add to Cart 4 times (for loop), Go to Cart ---
    const sizeDropdown = page.getByLabel('Size');
    await expect.soft(sizeDropdown).toBeVisible();
    await sizeDropdown.selectOption('M');
    await expect.soft(sizeDropdown).toHaveValue('M');
    console.log('7. Selected Size: M');

    const addToCartBtn = page.getByRole('button', { name: 'Add to Cart' });
    const cartCount = page.locator('#cart-target-desktop');
    const quantityToAdd = 4;

    for (let j = 1; j <= quantityToAdd; j++) {
        await expect.soft(addToCartBtn).toBeEnabled();

        await Promise.all([
            page.waitForResponse(res => res.url().includes('/cart/add') && res.status() === 200),
            addToCartBtn.click()
        ]);

        await expect.soft(cartCount).toHaveText(`(${j})`, { timeout: 10000 });
        console.log(`8.${j}. Added to cart | Current Cart Count:`, await cartCount.innerText());
    }

    // Click Check Out link in header to open My Cart page
    const checkOutLink = page.getByRole('link', { name: 'Check Out' });
    await expect.soft(checkOutLink).toBeVisible();
    await checkOutLink.click();
    console.log('9. Clicked Check Out link');

    // Verify My Cart page loaded
    const cartUrl = 'https://sauce-demo.myshopify.com/cart';
    await expect.soft(page).toHaveURL(cartUrl);
    await expect.soft(page.getByRole('heading', { name: 'My Cart' })).toBeVisible();
    console.log('10. Navigated to My Cart Page:', page.url());

    // --- STEP 4: My Cart Page Validation, Price Math, Order Note & Check Out ---
    const cart = page.locator('section#cart'); // #drawer duplicate-a avoid panna main cart mattum

    // 1. Product title & size ('M') verify panrathu
    const cartProductTitle = cart.locator('.row .info h3 a');
    await expect.soft(cartProductTitle).toContainText(selectedProductName);
    await expect.soft(cartProductTitle).toContainText('M');
    console.log('11. Cart Product Verified:', (await cartProductTitle.innerText()).trim());

    // 2. Quantity (4) verify panrathu
    const qtyInput = cart.locator('.row input[name="updates[]"]');
    await expect.soft(qtyInput).toHaveValue(String(quantityToAdd));
    const actualQty = Number(await qtyInput.inputValue());
    console.log('12. Cart Quantity Verified:', actualQty);

    // 3. Unit Price * Qty = Total Price (JS Math Logic)
    const unitPriceText = (await cart.locator('.row .price').innerText()).trim();
    const unitPrice = parseFloat(unitPriceText.replace('£', ''));
    const expectedTotal = (unitPrice * actualQty).toFixed(2); // e.g., "180.00"

    const rowTotal = cart.locator('.row .total span');
    const grandTotal = cart.locator('.cart.total h2');
    await expect.soft(rowTotal).toContainText(`£${expectedTotal}`);
    await expect.soft(grandTotal).toContainText(`£${expectedTotal}`);
    console.log(`13. Price Math Verified: £${unitPrice} x ${actualQty} = £${expectedTotal}`);

    // 4. Order Note fill panrathu
    const orderNote = page.getByPlaceholder('Add a note to your order...');
    const noteText = 'Please deliver between 10 AM and 6 PM. Call upon arrival.';
    await expect.soft(orderNote).toBeVisible();
    await orderNote.fill(noteText);
    await expect.soft(orderNote).toHaveValue(noteText);
    console.log('14. Order Note Filled:', noteText);

    // 5. Check Out button click panni Delivery/Payment page-ku porathu
    const checkoutBtn = page.locator('#checkout');
    await expect.soft(checkoutBtn).toBeEnabled();
    await checkoutBtn.click();
    console.log('15. Clicked Check Out button on Cart Page');

    // 6. Checkout (Delivery) page load aachanu Soft Assertion
    await expect.soft(page).toHaveURL(/\/checkouts\//);
    await expect.soft(page.getByRole('heading', { name: 'Delivery' })).toBeVisible();
    console.log('16. Navigated to Checkout Page:', page.url());

    // --- STEP 5: Delivery Details, Payment (iFrames) & Pay Now ---

    // 1. Guest checkout-aa iruntha Email field varum - athai safely handle panrathu
    const contactEmail = page.getByPlaceholder('Email or mobile phone number').or(page.getByPlaceholder('Email'));
    if (await contactEmail.first().isVisible()) {
        await contactEmail.first().fill('karthikeyanqa17@gmail.com');
        console.log('17. Contact Email Filled');
    }

    // 2. Delivery / Shipping Address Details
const countryDropdown = page.getByRole('combobox', { name: 'Country/Region' });
await expect.soft(countryDropdown).toBeVisible();
await countryDropdown.selectOption('IN');
await expect(page.getByPlaceholder('PIN code')).toBeVisible({ timeout: 15000 });
    console.log('18. Selected Country: India (IN)');

    const firstName = page.getByPlaceholder('First name (optional)');
    await expect.soft(firstName).toBeVisible();
    await firstName.fill('Karthik');

    const lastName = page.getByPlaceholder('Last name');
    await expect.soft(lastName).toBeVisible();
    await lastName.fill('Keyan');

    // 1. Address (Line 209) - #shipping-address1 பதிலா getByPlaceholder('Address')
    const address = page.getByPlaceholder('Address');
    await expect.soft(address).toBeVisible({ timeout: 10000 });
    await address.fill('123 Avinashi Road, Peelamedu');

    const city = page.getByPlaceholder('City');
    await expect.soft(city).toBeVisible();
    await city.fill('Coimbatore');

    const stateDropdown = page.getByRole('combobox', { name: 'State' });
    await expect.soft(stateDropdown).toBeVisible();
    await stateDropdown.selectOption('TN');

    const pinCode = page.getByPlaceholder('PIN code');
    await expect.soft(pinCode).toBeVisible();
    await pinCode.fill('641004');

    const phone = page.getByPlaceholder('Phone (optional)');
    await expect.soft(phone).toBeVisible();
    await phone.fill('9876543210');

    console.log('19. All Delivery Address Details Filled');

    // 2. Payment iFrames - getByPlaceholder பதிலா getByRole('textbox')
    await expect.soft(page.getByRole('heading', { name: 'Pay with credit card' })).toBeVisible({ timeout: 15000 });

    // 1. Card Number (Type like a real user)
    const cardNumber = page.frameLocator('iframe[title="Card number"]').getByRole('textbox');
    await expect.soft(cardNumber).toBeVisible({ timeout: 15000 });
    await cardNumber.click();
    await cardNumber.pressSequentially('1', { delay: 100 });
    console.log('20. Card Number Typed (Test Card: 1)');

    // 2. Expiry Date (Type '1228' without slash - Shopify auto-formats to '12 / 28')
    const expiryDate = page.frameLocator('iframe[title="Expiration date (MM / YY)"]').getByRole('textbox');
    await expect.soft(expiryDate).toBeVisible();
    await expiryDate.click();
    await expiryDate.pressSequentially('1228', { delay: 100 });
    console.log('21. Expiry Date Typed (12/28)');

    // 3. Security Code
    const securityCode = page.frameLocator('iframe[title="Security code"]').getByRole('textbox');
    await expect.soft(securityCode).toBeVisible();
    await securityCode.click();
    await securityCode.pressSequentially('123', { delay: 100 });
    console.log('22. Security Code Typed (123)');

    // 4. Name on Card
    const nameOnCard = page.frameLocator('iframe[title="Name on card"]').getByRole('textbox');
    await expect.soft(nameOnCard).toBeVisible();
    await nameOnCard.fill('Karthik Keyan');
    console.log('23. Name on Card Filled');

    // 3. Pay Now Button Click
    const payNowBtn = page.locator('#checkout-pay-button');
    await expect.soft(payNowBtn).toBeEnabled({ timeout: 15000 });
    await payNowBtn.click();
    console.log('24. Clicked Pay Now Button');

    // 4. Final Confirmation Check
    await expect.soft(page).toHaveURL(/thank_you|thank-you|orders/, { timeout: 15000 });
    console.log('25. Final URL after Pay Now:', page.url());

    // 5. Final Confirmation Check
    await page.waitForLoadState('networkidle');
    console.log('25. Final URL after Pay Now:', page.url());
});