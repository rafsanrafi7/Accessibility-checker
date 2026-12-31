const checkButton = document.getElementById("check-button");
const statusMessage = document.getElementById("status");
const resultsContainer = document.getElementById("results");
const checkedRules = ["image-alt", "button-name", "link-name"];
const ruleGuidance = {
  "image-alt": {
    title: "ছবির বিকল্প বর্ণনা নেই",
    problem: "ছবিটি কী দেখায়, তা লেখায় বলা হয়নি।",
    affects: "স্ক্রিন রিডার ব্যবহার করেন এমন অন্ধ বা কম দৃষ্টিশক্তির মানুষ ছবির তথ্য জানতে পারেন না।",
    fix: "ছবির অর্থ বোঝায় এমন alt লেখা দিন। সাজসজ্জার ছবি হলে alt ফাঁকা রাখুন।",
    example: '<img src="photo.jpg" alt="সবুজ মাঠে শিশুদের খেলা">'
  },
  "button-name": {
    title: "বাটনের নাম নেই",
    problem: "বাটনটি কী কাজ করে, তার কোনো পাঠযোগ্য নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কণ্ঠ দিয়ে ওয়েবসাইট চালান এমন মানুষ বাটনের কাজ বুঝতে পারেন না।",
    fix: "বাটনের ভেতরে কাজের নাম লিখুন। শুধু আইকন থাকলে aria-label দিন।",
    example: '<button type="button">খুঁজুন</button>'
  },
  "link-name": {
    title: "লিংকের নাম নেই",
    problem: "লিংকটি কোথায় নিয়ে যায়, তা বোঝার মতো কোনো নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কীবোর্ড দিয়ে লিংক খোঁজেন এমন মানুষ লিংকের গন্তব্য বুঝতে পারেন না।",
    fix: "লিংকের ভেতরে গন্তব্য বোঝায় এমন লেখা দিন।",
    example: '<a href="/contact">যোগাযোগ করুন</a>'
  }
};
const impactLabels = {
  minor: "কম",
  moderate: "মাঝারি",
  serious: "গুরুতর",
  critical: "অতি গুরুতর",
  unspecified: "নির্ধারিত হয়নি"
};

checkButton.addEventListener("click", checkCurrentPage);

async function checkCurrentPage() {
  checkButton.disabled = true;
  statusMessage.textContent = "বর্তমান পাতা পরীক্ষা করা হচ্ছে...";
  resultsContainer.replaceChildren();

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || typeof tab.id !== "number") {
      throw new Error("সক্রিয় ব্রাউজার ট্যাব পাওয়া যায়নি।");
    }

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["axe.min.js"]
    });

    const [execution] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async (ruleIds) => {
        const report = await axe.run(document, {
          runOnly: { type: "rule", values: ruleIds }
        });

        return report.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact || "unspecified",
          nodes: violation.nodes.map((node) => ({
            target: node.target,
            html: node.html
          }))
        }));
      },
      args: [checkedRules]
    });

    if (!execution || !Array.isArray(execution.result)) {
      throw new Error("পাতা থেকে পরীক্ষার ফলাফল পাওয়া যায়নি।");
    }

    displayResults(execution.result);
  } catch (error) {
    console.error("পাতা পরীক্ষা করা যায়নি।", error);
    statusMessage.textContent = "পাতা পরীক্ষা করা যায়নি। এই পাতায় এক্সটেনশন চালানোর অনুমতি আছে কি না দেখুন।";
  } finally {
    checkButton.disabled = false;
  }
}

function displayResults(violations) {
  if (violations.length === 0) {
    statusMessage.textContent = "এই পরীক্ষাগুলোতে কোনো সমস্যা পাওয়া যায়নি।";
    return;
  }

  const issueCount = violations.reduce((total, violation) => total + violation.nodes.length, 0);
  statusMessage.textContent = `${issueCount}টি সমস্যা পাওয়া গেছে।`;

  for (const violation of violations) {
    const guidance = ruleGuidance[violation.id];
    if (!guidance) {
      continue;
    }

    const card = document.createElement("article");
    card.className = "violation";

    const heading = document.createElement("h2");
    heading.textContent = `${guidance.title} (${violation.nodes.length}টি)`;
    card.appendChild(heading);

    const guidanceList = document.createElement("dl");
    addDetail(guidanceList, "সমস্যাটি কী", guidance.problem);
    addDetail(guidanceList, "কারা প্রভাবিত হন", guidance.affects);
    addDetail(guidanceList, "কীভাবে ঠিক করবেন", guidance.fix);
    addCodeExample(guidanceList, guidance.example);

    const impactHeading = document.createElement("dt");
    impactHeading.textContent = "সমস্যার গুরুত্ব";
    const impactText = document.createElement("dd");
    impactText.textContent = impactLabels[violation.impact] || impactLabels.unspecified;
    guidanceList.append(impactHeading, impactText);
    card.appendChild(guidanceList);

    const affectedHeading = document.createElement("h3");
    affectedHeading.textContent = "সমস্যাযুক্ত HTML";
    card.appendChild(affectedHeading);

    const list = document.createElement("ul");
    for (const node of violation.nodes) {
      const item = document.createElement("li");

      const selector = document.createElement("p");
      selector.className = "target";
      selector.textContent = `উপাদানের ঠিকানা: ${node.target.join(", ")}`;

      const html = document.createElement("pre");
      html.className = "affected-html";
      html.textContent = node.html || "HTML দেখানো যায়নি।";

      item.append(selector, html);
      list.appendChild(item);
    }

    card.appendChild(list);
    resultsContainer.appendChild(card);
  }
}

function addDetail(list, label, text) {
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = text;
  list.append(term, description);
}

function addCodeExample(list, example) {
  const term = document.createElement("dt");
  term.textContent = "কোডের উদাহরণ";
  const description = document.createElement("dd");
  const code = document.createElement("code");
  code.textContent = example;
  description.appendChild(code);
  list.append(term, description);
}
