const { chromium } = require('playwright');
const path = require('path');

(async () => {
    // Caption and Image Path can be passed as arguments.
    const caption = process.argv[2] || "Automating LinkedIn posts with Playwright! 🚀 #automation #playwright #n8n";
    const imagePath = process.argv[3] || '/home/franz/Documents/RPA_n8n/Mindkraft_2024.jpeg';

    console.log(`Starting post with caption: "${caption}" and image: "${imagePath}"`);

    const browser = await chromium.launch({
        headless: false
    });

    const context = await browser.newContext({
        storageState: 'auth.json'
    });

    const page = await context.newPage();

    // Set viewport
    await page.setViewportSize({ width: 1280, height: 720 });

    try {
        console.log("Opening LinkedIn Feed...");
        await page.goto('https://www.linkedin.com/feed/', {
            waitUntil: 'domcontentloaded',
            timeout: 60000
        });

        // Wait for page to stabilize.
        await page.waitForTimeout(6000);

        // ✅ STEP 1: Click the "Photo" button and handle the File Chooser
        // We use page.waitForEvent('filechooser') to intercept the OS dialog.
        console.log("Clicking the 'Photo' button and selecting image...");

        const photoButtonSelector = 'div[role="button"]:has-text("Photo"), button[aria-label="Add media"], div[role="button"]:has(svg#image-medium)';
        await page.waitForSelector(photoButtonSelector, { state: 'visible', timeout: 15000 });

        // Start waiting for the file chooser before clicking
        const fileChooserPromise = page.waitForEvent('filechooser');
        await page.click(photoButtonSelector);
        const fileChooser = await fileChooserPromise;

        // Set the files programmatically (this prevents the OS dialog from getting stuck)
        await fileChooser.setFiles(imagePath);

        // ✅ STEP 2: Handle the Image Preview/Editor modal ("Next" or "Done" button).
        console.log("Image selected. Waiting for LinkedIn to process...");
        await page.waitForTimeout(4000);

        const nextButtonSelector = 'button:has-text("Next"), button:has-text("Done"), button:has-text("Apply")';
        const nextButton = await page.waitForSelector(nextButtonSelector, { state: 'visible', timeout: 20000 });
        console.log("Clicking Next/Done...");
        await nextButton.click();

        // ✅ STEP 3: Type the caption in the editor.
        console.log("Wait for text editor and typing caption...");
        const editorSelector = 'div[role="textbox"]';
        await page.waitForSelector(editorSelector, { state: 'visible', timeout: 15000 });

        await page.click(editorSelector);
        // Clear any existing text
        await page.keyboard.press('Control+A');
        await page.keyboard.press('Backspace');
        await page.keyboard.type(caption, { delay: 30 });

        console.log("Waiting for Post button to stabilize...");
        await page.waitForTimeout(3000);

        // ✅ STEP 4: Click Post safely.
        const postButtonSelector = 'button:has-text("Post"):not([disabled])';
        const postButton = page.locator(postButtonSelector).last();

        await postButton.waitFor({ state: 'visible', timeout: 15000 });
        await postButton.scrollIntoViewIfNeeded();
        await postButton.click({ force: true });

        console.log("✅ LinkedIn post created successfully!");

        // Final wait to ensure post is sent
        await page.waitForTimeout(6000);

    } catch (err) {
        console.error("❌ Automation failed:", err.message);
        await page.screenshot({ path: 'linkedin_post_error.png' });
        console.log(`Saved failure screenshot to linkedin_post_error.png`);
    } finally {
        await browser.close();
    }
})();