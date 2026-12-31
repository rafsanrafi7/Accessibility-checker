const checkButton = document.getElementById("check-button");
const statusMessage = document.getElementById("status");
const resultsContainer = document.getElementById("results");
const automatedScore = document.getElementById("automated-score");
const manualReviewCount = document.getElementById("manual-review-count");
const checklistControls = document.getElementById("checklist-controls");
const checklistForm = document.getElementById("checklist-form");
const checklistStatus = document.getElementById("checklist-status");
const manualChecklistSummary = document.getElementById("manual-checklist-summary");
const checklistSubmissionSummary = document.getElementById("checklist-submission-summary");
const submitChecklistButton = document.getElementById("submit-checklist");
const resetChecklistButton = document.getElementById("reset-checklist");
const checkedRules = ["image-alt", "button-name", "link-name", "label", "select-name", "color-contrast"];
const checklistStoragePrefix = "keyboard-checklist:";
const checklistQuestionNames = ["tab-reach", "focus-visible", "tab-order", "button-keys", "escape-close", "focus-trap"];
let checklistStorageKey = null;
let checklistAnswers = {};
const ruleGuidance = {
  "image-alt": {
    title: "ছবির বিকল্প বর্ণনা নেই",
    problem: "ছবিটি কী দেখায়, তা লেখায় বলা হয়নি।",
    affects: "স্ক্রিন রিডার ব্যবহার করেন এমন অন্ধ বা কম দৃষ্টিশক্তির মানুষ ছবির তথ্য জানতে পারেন না।",
    fix: 'ছবির অর্থ বোঝায় এমন alt লেখা দিন। সাজসজ্জার ছবি হলে alt="" ব্যবহার করুন।',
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
  },
  "label": {
    title: "ইনপুটের জন্য লেবেল নেই",
    problem: "ইনপুট ফিল্ডটি কোন তথ্য চায়, তা পাঠযোগ্য নামে বলা হয়নি।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং ভুল লিখুন এমন মানুষ কোন ফিল্ডটি পূরণ করবেন তা বুঝতে পারেন না।",
    fix: "ইনপুটের id এবং একটি সঙ্গতপন্থী label-এর for একই মানে দিন।",
    example: '<label for="email">ইমেইল ঠিকানা</label>\n<input id="email" type="email">'
  },
  "select-name": {
    title: "সিলেক্ট ফিল্ডের নাম নেই",
    problem: "ড্রপডাউনটি কোন তথ্য চায়, তা বোঝার মতো কোনো নাম নেই।",
    affects: "স্ক্রিন রিডার ব্যবহারকারী এবং কীবোর্ড দিয়ে ফর্ম চালান এমন মানুষ ফিল্ডের উদ্দেশ্য বুঝতে পারেন না।",
    fix: "select-এর id ব্যবহার করে একটি label দিন অথবা সঠিক aria-label/aria-labelledby ব্যবহার করুন।",
    example: '<label for="district">জেলা</label>\n<select id="district">...</select>'
  },
  "placeholder-name": {
    title: "ফর্ম ফিল্ডটি কেবল placeholder-এর উপর নির্ভরশীল",
    problem: "এই ইনপুট বা textarea-এর স্থায়ী লেবেল নেই; কেবল placeholder লেখা ব্যবহার করা হচ্ছে।",
    affects: "টাইপ করা শুরু করলে placeholder মুছে যেতে পারে। স্ক্রিন রিডার ব্যবহারকারীরাও ফিল্ডটি কী জন্য তা সবসময় বুঝতে পারে না।",
    fix: "শুধু placeholder-এর বদলে দৃশ্যমান label দিন; placeholder ব্যবহার করতে চাইলে এটিকে অতিরিক্ত সহায়তা হিসেবে রাখুন।",
    example: '<label for="name">নাম</label>\n<input id="name" type="text" placeholder="যেমন: রফিক">'
  },
  "color-contrast": {
    title: "লেখার রঙের কনট্রাস্ট পর্যাপ্ত নয়",
    problem: "লেখা ও পটভূমির মধ্যে পার্থক্য প্রয়োজনীয় কনট্রাস্ট অনুপাত পৌঁছায়নি।",
    affects: "কম দৃষ্টিশক্তি, বর্ণান্ধতা বা কন্ট্রাস্ট সংবেদনশীল মানুষ লেখাটি পড়ে নাও থাকতে পারেন।",
    fix: "লেখা বা পটভূমির রঙ এমনভাবে পরিবর্তন করুন যাতে বর্তমান অনুপাত প্রয়োজনীয় অনুপাতের সমান বা বেশি হয়।",
    example: "পটভূমি সাদা ও লেখা #555555 হলে স্বাভাবিক লেখার কনট্রাস্ট সাধারণত ৪.৫:১-এর বেশি।"
  }
};
const impactLabels = {
  minor: "কম",
  moderate: "মাঝারি",
  serious: "গুরুতর",
  critical: "অতি গুরুতর",
  unspecified: "নির্ধারিত হয়নি"
};
const impactWeights = {
  critical: 4,
  serious: 3,
  moderate: 2,
  minor: 1,
  unspecified: 1
};

function toBanglaDigits(value) {
  return String(value).replace(/\d/g, (digit) => "০১২৩৪৫৬৭৮৯"[Number(digit)]);
}

checkButton.addEventListener("click", checkCurrentPage);
checklistForm.addEventListener("change", saveChecklistAnswer);
submitChecklistButton.addEventListener("click", submitChecklist);
resetChecklistButton.addEventListener("click", resetChecklist);
updateChecklistSummary();
initializeChecklist();

async function initializeChecklist() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || typeof tab.url !== "string" || tab.url.length === 0) {
      checklistStatus.textContent = "এই পাতার ঠিকানা পাওয়া যায়নি; উত্তর সংরক্ষণ করা যাবে না।";
      return;
    }

    checklistStorageKey = checklistStoragePrefix + tab.url;
    const savedAnswers = localStorage.getItem(checklistStorageKey);
    if (savedAnswers) {
      const parsedAnswers = JSON.parse(savedAnswers);
      if (!parsedAnswers || typeof parsedAnswers !== "object" || Array.isArray(parsedAnswers)) {
        throw new Error("সংরক্ষিত উত্তর পড়া যায়নি।");
      }
      checklistAnswers = parsedAnswers;
      for (const [name, value] of Object.entries(checklistAnswers)) {
        if (checklistQuestionNames.includes(name) && ["pass", "fail", "na"].includes(value)) {
          const radio = Array.from(checklistForm.querySelectorAll('input[type="radio"]'))
            .find((option) => option.name === name && option.value === value);
          if (radio) {
            radio.checked = true;
          }
        }
      }
    }

    checklistControls.disabled = false;
    checklistStatus.textContent = "উত্তর এই পাতার জন্য সংরক্ষিত হবে।";
    updateChecklistSummary();
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর লোড করা যায়নি।", error);
    checklistStatus.textContent = "উত্তর লোড করা যায়নি। পপআপ বন্ধ করে আবার খুলুন।";
  }
}

function saveChecklistAnswer(event) {
  const answer = event.target;
  if (!(answer instanceof HTMLInputElement) || answer.type !== "radio" || !checklistStorageKey) {
    return;
  }

  clearChecklistSubmissionSummary();
  checklistAnswers[answer.name] = answer.value;
  updateChecklistSummary();
  try {
    localStorage.setItem(checklistStorageKey, JSON.stringify(checklistAnswers));
    checklistStatus.textContent = "উত্তর এই পাতার জন্য সংরক্ষণ করা হয়েছে।";
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর সংরক্ষণ করা যায়নি।", error);
    checklistStatus.textContent = "উত্তর সংরক্ষণ করা যায়নি। ব্রাউজারের স্টোরেজ পরীক্ষা করুন।";
  }
}

function submitChecklist() {
  const counts = getChecklistCounts();
  checklistSubmissionSummary.replaceChildren();

  const summary = document.createElement("p");
  summary.textContent =
    `পাস: ${toBanglaDigits(counts.pass)}টি, ফেল: ${toBanglaDigits(counts.fail)}টি, ` +
    `প্রযোজ্য নয়: ${toBanglaDigits(counts.notApplicable)}টি; ` +
    `এখনও উত্তর বাকি: ${toBanglaDigits(counts.unanswered)}টি।`;
  checklistSubmissionSummary.appendChild(summary);

  const failedQuestions = checklistQuestionNames.filter((name) => checklistAnswers[name] === "fail");
  if (failedQuestions.length > 0) {
    const heading = document.createElement("h4");
    heading.textContent = "ফেল করা প্রশ্ন";
    const list = document.createElement("ul");
    for (const name of failedQuestions) {
      const radio = checklistForm.querySelector(`input[type="radio"][name="${name}"]`);
      const question = radio.closest("fieldset").querySelector("legend");
      const item = document.createElement("li");
      item.textContent = question.textContent;
      list.appendChild(item);
    }
    checklistSubmissionSummary.append(heading, list);
  } else {
    const noFailures = document.createElement("p");
    noFailures.textContent = "ফেল করা প্রশ্ন নেই।";
    checklistSubmissionSummary.appendChild(noFailures);
  }

  checklistSubmissionSummary.hidden = false;
}

function clearChecklistSubmissionSummary() {
  checklistSubmissionSummary.hidden = true;
  checklistSubmissionSummary.replaceChildren();
}

function resetChecklist() {
  if (!checklistStorageKey) {
    return;
  }

  try {
    localStorage.removeItem(checklistStorageKey);
    checklistAnswers = {};
    checklistForm.reset();
    clearChecklistSubmissionSummary();
    updateChecklistSummary();
    checklistStatus.textContent = "এই পাতার সব উত্তর মুছে ফেলা হয়েছে।";
  } catch (error) {
    console.error("কীবোর্ড পরীক্ষার উত্তর মুছে ফেলা যায়নি।", error);
    checklistStatus.textContent = "উত্তর মুছে ফেলা যায়নি। ব্রাউজারের স্টোরেজ পরীক্ষা করুন।";
  }
}

async function checkCurrentPage() {
  checkButton.disabled = true;
  statusMessage.textContent = "বর্তমান পাতা পরীক্ষা করা হচ্ছে...";
  resultsContainer.replaceChildren();
  automatedScore.textContent = "স্কোর গণনা করা হচ্ছে...";
  manualReviewCount.textContent = "হাতে পর্যালোচনার সংখ্যা গণনা করা হচ্ছে...";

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

        const violations = report.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact || "unspecified",
          nodes: violation.nodes.map((node) => ({
            target: node.target,
            html: node.html,
            contrast: node.any
              .map((check) => check.data)
              .find((data) => data && (
                data.fgColor ||
                data.bgColor ||
                data.contrastRatio ||
                data.expectedContrastRatio
              )) || null
          }))
        }));

        const incomplete = report.incomplete
          .filter((result) => result.id === "color-contrast")
          .flatMap((result) => result.nodes.map((node) => ({
            target: node.target,
            html: node.html,
            message: node.failureSummary || "axe-core এই রঙের কনট্রাস্ট নিশ্চিত করতে পারেনি।"
          })));

        const passes = report.passes.map((pass) => ({
          impact: pass.impact || "unspecified",
          count: pass.nodes.length
        }));

        const placeholderNodes = Array.from(document.querySelectorAll("input[placeholder], textarea[placeholder]"))
          .filter((field) => {
            if (field.matches("input") && ["hidden", "button", "submit", "reset", "image"].includes(field.type)) {
              return false;
            }

            const hasExplicitLabel = field.id
              ? Array.from(document.querySelectorAll("label")).some((label) => label.htmlFor === field.id)
              : false;
            const hasWrappingLabel = Boolean(field.closest("label"));
            const hasAriaLabel = field.hasAttribute("aria-label") && field.getAttribute("aria-label").trim();
            const hasAriaLabelledby = field.hasAttribute("aria-labelledby") && field.getAttribute("aria-labelledby").trim();
            const hasTitle = field.hasAttribute("title") && field.getAttribute("title").trim();

            return !hasExplicitLabel && !hasWrappingLabel && !hasAriaLabel && !hasAriaLabelledby && !hasTitle;
          })
          .map((field) => ({
            target: [field.tagName.toLowerCase() + (field.id ? "#" + field.id : "")],
            html: field.outerHTML
          }));

        if (placeholderNodes.length > 0) {
          violations.push({
            id: "placeholder-name",
            impact: "moderate",
            nodes: placeholderNodes
          });
        }

        return { violations, passes, incomplete };
      },
      args: [checkedRules]
    });

    if (!execution || !execution.result ||
      !Array.isArray(execution.result.violations) ||
      !Array.isArray(execution.result.passes) ||
      !Array.isArray(execution.result.incomplete)) {
      throw new Error("পাতা থেকে পরীক্ষার ফলাফল পাওয়া যায়নি।");
    }

    displayResults(execution.result);
  } catch (error) {
    console.error("পাতা পরীক্ষা করা যায়নি।", error);
    statusMessage.textContent = "পাতা পরীক্ষা করা যায়নি। এই পাতায় এক্সটেনশন চালানোর অনুমতি আছে কি না দেখুন।";
    automatedScore.textContent = "স্কোর গণনা করা যায়নি।";
    manualReviewCount.textContent = "হাতে পর্যালোচনার সংখ্যা পাওয়া যায়নি।";
  } finally {
    checkButton.disabled = false;
  }
}

function displayResults(result) {
  const violations = result.violations || [];
  const passes = result.passes || [];
  const incomplete = result.incomplete || [];
  const passedWeight = passes.reduce((total, pass) => {
    const weight = impactWeights[pass.impact] || impactWeights.unspecified;
    return total + weight * pass.count;
  }, 0);
  const failedWeight = violations.reduce((total, violation) => {
    const weight = impactWeights[violation.impact] || impactWeights.unspecified;
    return total + weight * violation.nodes.length;
  }, 0);
  const checkedWeight = passedWeight + failedWeight;

  if (checkedWeight === 0) {
    automatedScore.textContent = "স্কোর নেই—কোনো উপাদান পরীক্ষা করা হয়নি।";
  } else {
    const score = (100 * passedWeight) / checkedWeight;
    automatedScore.textContent = `স্কোর: ${toBanglaDigits(score.toFixed(1))}/১০০`;
  }

  manualReviewCount.textContent =
    `হাতে পর্যালোচনা প্রয়োজন: ${toBanglaDigits(incomplete.length)}টি। এই ফল স্কোরে ধরা হয়নি।`;

  if (checkedWeight === 0 && incomplete.length === 0) {
    statusMessage.textContent = "কোনো উপাদান পরীক্ষা করা হয়নি।";
    return;
  }

  if (violations.length === 0 && incomplete.length === 0) {
    statusMessage.textContent = "এই পরীক্ষাগুলোতে কোনো সমস্যা পাওয়া যায়নি।";
    return;
  }

  const issueCount = violations.reduce((total, violation) => total + violation.nodes.length, 0);
  const manualCount = incomplete.length;
  if (manualCount > 0) {
    statusMessage.textContent = `${toBanglaDigits(issueCount)}টি সমস্যা এবং ${toBanglaDigits(manualCount)}টি হাতে পরীক্ষা করার বিষয় পাওয়া গেছে।`;
  } else {
    statusMessage.textContent = `${toBanglaDigits(issueCount)}টি সমস্যা পাওয়া গেছে।`;
  }

  for (const violation of violations) {
    const guidance = ruleGuidance[violation.id];
    if (!guidance) {
      continue;
    }

    const card = document.createElement("article");
    card.className = "violation";

    const heading = document.createElement("h2");
    heading.textContent = `${guidance.title} (${toBanglaDigits(violation.nodes.length)}টি)`;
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

      if (violation.id === "color-contrast" && node.contrast) {
        const contrastDetails = document.createElement("dl");
        addDetail(contrastDetails, "লেখার রঙ", node.contrast.fgColor || "নির্ধারণ করা যায়নি");
        addDetail(contrastDetails, "পটভূমির রঙ", node.contrast.bgColor || "নির্ধারণ করা যায়নি");
        addDetail(
          contrastDetails,
          "বর্তমান কনট্রাস্ট অনুপাত",
          node.contrast.contrastRatio
            ? `${toBanglaDigits(node.contrast.contrastRatio)}:১`
            : "নির্ধারণ করা যায়নি"
        );
        addDetail(
          contrastDetails,
          "প্রয়োজনীয় অনুপাত",
          node.contrast.expectedContrastRatio
            ? `${toBanglaDigits(node.contrast.expectedContrastRatio)}:১`
            : "নির্ধারণ করা যায়নি"
        );
        item.append(selector, contrastDetails, html);
      } else {
        item.append(selector, html);
      }
      list.appendChild(item);
    }

    card.appendChild(list);
    resultsContainer.appendChild(card);
  }

  if (incomplete.length > 0) {
    const card = document.createElement("article");
    card.className = "violation";

    const heading = document.createElement("h2");
    heading.textContent = `color-contrast পরীক্ষা হাতে করতে হবে (${toBanglaDigits(incomplete.length)}টি)`;
    card.appendChild(heading);

    const manualDetails = document.createElement("dl");
    addDetail(
      manualDetails,
      "কেন হাতে পরীক্ষা করবেন",
      "axe-core পটভূমির ছবি, গ্রেডিয়েন্ট বা অন্যান্য কারণের জন্য কনট্রাস্ট নিশ্চিত করতে পারেনি। এই উপাদানগুলোটি নিজে পরীক্ষা করুন।"
    );
    card.appendChild(manualDetails);

    const list = document.createElement("ul");
    for (const node of incomplete) {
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

function updateChecklistSummary() {
  const counts = getChecklistCounts();

  manualChecklistSummary.textContent =
    `পাস: ${toBanglaDigits(counts.pass)}টি, ফেল: ${toBanglaDigits(counts.fail)}টি, ` +
    `প্রযোজ্য নয়: ${toBanglaDigits(counts.notApplicable)}টি; ` +
    `এখনও উত্তর বাকি: ${toBanglaDigits(counts.unanswered)}টি।`;
}

function getChecklistCounts() {
  const countAnswers = (value) => checklistQuestionNames
    .filter((name) => checklistAnswers[name] === value)
    .length;
  const pass = countAnswers("pass");
  const fail = countAnswers("fail");
  const notApplicable = countAnswers("na");

  return {
    pass,
    fail,
    notApplicable,
    unanswered: checklistQuestionNames.length - pass - fail - notApplicable
  };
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
