# Bangla Accessibility Checker

Bangla Accessibility Checker is a Chrome extension that checks the active web page for common accessibility issues:

- Images without alternative text
- Buttons without accessible names
- Links without accessible names
- Form inputs and select fields without accessible names
- Low text-background colour contrast

The popup is written in Bengali and displays the affected HTML, issue impact, why the issue matters, and a basic fix example.

## Features

- Uses [axe-core](https://github.com/dequelabs/axe-core) to run accessibility checks
- Reports image, button, link, form input, select field, and colour contrast violations
- Reports text colour, background colour, current contrast ratio, and required ratio
- Shows when axe-core needs manual contrast review
- Groups incomplete contrast checks by axe-core reason key with Bengali instructions; unfamiliar keys are shown by name
- Includes a keyboard accessibility checklist with per-page saved answers
- Shows a severity-weighted automated score and a separate checklist summary
- Shows a separate manual checklist score and downloads a standalone Bangla HTML report
- Adds a report summary table with problem type, count, and seriousness
- Shows the CSS selector and affected HTML for each issue
- Provides Bengali explanations and fix guidance
- Runs entirely in the browser and does not send page content to a server

## Install as an unpacked extension

1. Open Google Chrome and visit `chrome://extensions/`.
2. Turn on **Developer mode**.
3. Select **Load unpacked**.
4. Choose this project folder.
5. Pin **Bangla Accessibility Checker** from the Chrome toolbar if you want quick access.

## Usage

1. Open a web page you want to check.
2. Click the extension icon.
3. Select **পাতা পরীক্ষা করুন**.
4. Review the issue count and the listed HTML examples.
5. Use the keyboard checklist to test the page manually; answers are saved separately for each page URL. Select **জমা দিন** to view a Bangla summary and any failed questions; changing an answer hides the old summary.
6. Read the automated score formula and the manual checklist score separately; the scores are indicators and do not prove a page is accessible.
7. After a scan, select **রিপোর্ট ডাউনলোড করুন** to save a standalone HTML report with the automated and manual results.

The automated score is the weighted share of passing elements: `100 × passed weight / (passed weight + failed weight)`. Weights are critical 4, serious 3, moderate 2, and minor 1; unspecified impact uses weight 1. Placeholder-only warnings count as failures. Incomplete results are excluded and shown separately for manual review. If no elements were checked, no score is shown. The score is only a rough indicator, not an accessibility certification.

## Test page

Open `test.html` in Chrome and run the checker to see a sample result. The page intentionally includes:

- An image without `alt` text
- A button without an accessible name
- A link without accessible text
- An unlabeled text input
- A text input that relies only on a placeholder
- An unlabeled select field
- Low-contrast text

The checker also separately warns when an input or textarea relies only on `placeholder` text and has no visible or ARIA form label.

## Permissions

- `activeTab`: allows the extension to work with the current tab after you open the popup and click the check button.
- `scripting`: allows the extension to run axe-core and the selected rules on the active page.

The extension may be unable to inspect Chrome-internal pages, restricted browser pages, or other pages where scripting is blocked.

## Project structure

- `manifest.json` - Chrome extension configuration
- `popup.html` - popup markup
- `popup.css` - popup styling
- `popup.js` - axe-core execution and Bengali result rendering
- `axe.min.js` - bundled axe-core library
- `test.html` - local sample page for testing
- `LICENSE-axe-core.txt` - axe-core license
