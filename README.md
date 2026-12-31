# Bangla Accessibility Checker

## The problem

Web pages can be difficult to use when images have no text alternative, controls have no accessible name, or text is hard to read against its background. This extension checks for a limited set of these issues and explains the results in Bengali.

## Who it helps

The extension is for website developers, content editors, and reviewers. Its findings can help identify barriers for people who use screen readers or keyboards, and for people who need clear text contrast.

## Features

- Runs bundled axe-core checks for image alternatives, button and link names, input and select labels, and text contrast.
- Adds a warning for inputs and textareas that rely on a placeholder without another label.
- Shows Bengali explanations, affected HTML, and suggested fixes. Contrast findings include text colour, background colour, current ratio, and required ratio.
- Groups contrast results that need manual review by axe-core reason key, with Bengali checking instructions. Unknown keys are shown by name.
- Includes a six-question keyboard checklist. Answers are saved per page URL in browser storage and can be submitted or reset.
- Shows an automated score and a separate manual checklist score.
- After a scan, downloads a standalone HTML report with findings, scores, manual review items, and checklist results.

## Install in Chrome

1. Open `chrome://extensions/`.
2. Turn on **Developer mode**.
3. Select **Load unpacked**.
4. Choose this project folder.
5. Pin the extension from the Chrome toolbar if you want quick access.
6. To test the local `test.html` file, open the extension's **Details** and turn on **Allow access to file URLs**.

## Use the extension

1. Open the page you want to review.
2. Select the extension icon, then select **পাতা পরীক্ষা করুন**.
3. Review the findings and any contrast items marked for manual review.
4. Use the keyboard checklist to test the page. Select **জমা দিন** to see its summary; answers are saved for that page, and **উত্তর মুছুন** clears them.
5. After the scan, select **রিপোর্ট ডাউনলোড করুন** to save the report.

The extension cannot run on some restricted pages, such as Chrome internal pages.

## How the scores work

### Automated score

The automated score is:

`100 × weighted passing elements / (weighted passing elements + weighted failing elements)`

The weights are critical = 4, serious = 3, moderate = 2, and minor = 1. An unspecified impact uses weight 1. Placeholder-only warnings count as failures. Incomplete axe-core results are excluded and listed for manual review. If no elements were checked, no score is shown.

### Manual checklist score

The manual score is:

`100 × Pass / (Pass + Fail)`

“Not applicable” and unanswered checklist items are excluded. If there are no Pass or Fail answers, no score is shown.

## Limitations

- The extension checks selected rules only; it does not find every accessibility problem.
- Some contrast results cannot be decided automatically and need a person to check them.
- The keyboard checklist is a manual self-check, not an automated keyboard test.
- A high score does not mean a page is accessible.
- Scans may be unavailable on pages where Chrome blocks extension scripts.

## Privacy

Scans run in the browser with the bundled axe-core file. The extension does not send scan results to a server. Checklist answers are stored in browser storage, separately for each page URL. The report is generated and downloaded locally.

## Credit

This extension includes [axe-core](https://github.com/dequelabs/axe-core), maintained by Deque. axe-core is licensed under the [Mozilla Public License 2.0 (MPL 2.0)](https://www.mozilla.org/en-US/MPL/2.0/). See [`LICENSE-axe-core.txt`](./LICENSE-axe-core.txt).
