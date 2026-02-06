// Load settings
let jiraPrefixes = ["PROJ-"]; // Default prefix as array
let jiraBaseUrl = "https://your-jira-instance.atlassian.net/browse/";
let messageTemplate = `Hi Team, I have created PR for {{jiraUrl}}. Kindly help to review. Thanks.

{{prUrl}}`;

// Load settings with error handling
try {
  chrome.storage.sync.get(["jiraPrefix", "jiraBaseUrl", "messageTemplate"], (result) => {
    if (chrome.runtime.lastError) {
      console.error('[PR Message Extension] Error loading settings:', chrome.runtime.lastError);
      return;
    }
    if (result.jiraPrefix) jiraPrefixes = result.jiraPrefix.split(',').map(prefix => prefix.trim());
    if (result.jiraBaseUrl) jiraBaseUrl = result.jiraBaseUrl;
    if (result.messageTemplate) messageTemplate = result.messageTemplate;
  });
} catch (error) {
  console.error('[PR Message Extension] Failed to load settings:', error);
}

// Helper: Extract project name from GitHub URL
function extractProjectName() {
  const pathParts = window.location.pathname.split('/');
  if (pathParts.length >= 3) {
    const owner = pathParts[1];
    let repo = pathParts[2];
    
    return `${repo}`;
  }
  return "project";
}

// Helper: Extract PR title
function extractPRTitle() {
  const titleElement = document.querySelector(".js-issue-title") || 
                      document.querySelector("[data-testid='issue-title']") ||
                      document.querySelector("h1.gh-header-title .js-issue-title") ||
                      document.querySelector("bdi.js-issue-title") ||
                      document.querySelector(".prc-PageHeader-Title-p0Mgh .markdown-title") ||
                      document.querySelector("[data-component='PH_Title'] .markdown-title");
  
  let title = titleElement?.textContent?.trim() || "PR Title";
  
  // Remove JIRA ticket numbers from title if present
  for (const prefix of jiraPrefixes) {
    const ticketRegex = new RegExp(`${prefix.replace('-', '\\-')}\\d+[\\s\\-]*`, "gi");
    title = title.replace(ticketRegex, '').trim();
  }
  
  // Clean up any leading/trailing dashes or spaces
  title = title.replace(/^[\s\-]+|[\s\-]+$/g, '');
  
  return title || "PR Title";
}

// Helper: Extract ticket number from branch name
function extractJiraTicket(branch) {
  for (const prefix of jiraPrefixes) {
    // Support formats like feature/PROJ-123-test, bugfix/PROJ-123-test, or just PROJ-123
    const regex = new RegExp(`(?:feature|bugfix|hotfix|chore)?/?${prefix.replace('-', '\\-')}\\d+`, "i");
    const match = branch.match(regex);
    if (match) {
      // Extract just the ticket number part (e.g., PROJ-123 from feature/PROJ-123-test)
      const ticketRegex = new RegExp(`${prefix.replace('-', '\\-')}\\d+`, "i");
      const ticketMatch = match[0].match(ticketRegex);
      return ticketMatch ? ticketMatch[0].toUpperCase() : null;
    }
  }
  return null;
}

// Helper: Generate JIRA ticket link
function generateJiraLink(jiraTicket) {
  return `[${jiraTicket}](${jiraBaseUrl}${jiraTicket})`;
}               

// Helper: Generate message
function generateMessage(jiraTicket, projectName, prUrl, prTitle) {
  const jiraUrl = `${jiraBaseUrl}${jiraTicket}`;
  const jiraTicketNumber = jiraTicket; // Just the ticket number without link
  
  let message = messageTemplate;
  
  // Handle individual variable replacements
  message = message.replace(/\{\{\s*jiraTicket\s*\}\}/g, jiraTicketNumber); // Just the ticket number
  message = message.replace(/\{\{\s*jiraUrl\s*\}\}/g, jiraUrl);
  message = message.replace(/\{\{\s*projectName\s*\}\}/g, projectName);
  message = message.replace(/\{\{\s*prUrl\s*\}\}/g, prUrl);
  message = message.replace(/\{\{\s*prTitle\s*\}\}/g, prTitle);
  
  return message;
}

// Inject button
function injectButton() {
  if (document.getElementById("generate-pr-message")) {
    return true;
  }
  
  // Target the button container next to Edit button (new GitHub UI)
  let target = document.querySelector('[data-component="PH_Actions"] .d-flex.gap-2') ||
               document.querySelector('.prc-PageHeader-Actions-wawWm .d-flex') ||
               document.querySelector('[data-component="PH_Actions"]') ||
               document.querySelector(".gh-header-actions") || 
               document.querySelector(".gh-header-meta");
  
  if (!target) {
    return false;
  }

  // Create button matching GitHub's new design system (Primer React Components)
  const button = document.createElement("button");
  button.id = "generate-pr-message";
  button.type = "button";
  button.className = "prc-Button-ButtonBase-9n-Xk";
  button.setAttribute("data-loading", "false");
  button.setAttribute("data-no-visuals", "true");
  button.setAttribute("data-size", "small");
  button.setAttribute("data-variant", "default");
  
  // Create the inner structure to match GitHub's button exactly
  const buttonContent = document.createElement("span");
  buttonContent.setAttribute("data-component", "buttonContent");
  buttonContent.setAttribute("data-align", "center");
  buttonContent.className = "prc-Button-ButtonContent-Iohp5";
  
  const buttonLabel = document.createElement("span");
  buttonLabel.setAttribute("data-component", "text");
  buttonLabel.className = "prc-Button-Label-FWkx3";
  buttonLabel.textContent = "Generate PR Message";
  
  buttonContent.appendChild(buttonLabel);
  button.appendChild(buttonContent);

  button.onclick = () => {
    // Find the head branch (source branch, not the base branch)
    // In the new GitHub UI, there are two branch elements with the same class
    // The base branch comes first, head branch comes second
    const branchElements = document.querySelectorAll('.prc-BranchName-BranchName-CMTaU');
    let branchElement = null;
    
    if (branchElements.length >= 2) {
      // Second element is the head/source branch
      branchElement = branchElements[1];
    } else {
      // Fallback to old selectors
      branchElement = document.querySelector(".head-ref") || 
                     document.querySelector("[data-hovercard-type='pull_request'] .commit-ref") ||
                     branchElements[0];
    }
    
    const branch = branchElement?.textContent?.trim() || "";
    const jiraTicket = extractJiraTicket(branch);
    const projectName = extractProjectName();
    const prUrl = window.location.href;
    const prTitle = extractPRTitle();

    if (!jiraTicket) {
      alert(`JIRA ticket not found in branch name "${branch}". Expected format: feature/${jiraPrefixes[0]}123-description or ${jiraPrefixes[0]}123`);
      return;
    }

    const message = generateMessage(jiraTicket, projectName, prUrl, prTitle);
    navigator.clipboard.writeText(message).then(() => {
      // Show success feedback
      const buttonLabel = button.querySelector('[data-component="text"]');
      const originalText = buttonLabel.textContent;
      buttonLabel.textContent = "✓ Copied!";
      button.setAttribute("data-variant", "primary");
      setTimeout(() => {
        buttonLabel.textContent = originalText;
        button.setAttribute("data-variant", "default");
      }, 2000);
    }).catch((err) => {
      console.error('[PR Message Extension] Failed to copy:', err);
      alert("Failed to copy to clipboard. Please copy manually:\n\n" + message);
    });
  };

  // Insert button at the beginning (before Edit button)
  target.insertBefore(button, target.firstChild);
  return true;
}

// Wait for DOM and retry if needed
function waitForElements() {
  const found = injectButton();
  
  if (!found) {
    setTimeout(waitForElements, 500);
  }
}

// Initialize with better detection
function initialize() {
  // Check if we're on a PR page
  if (!window.location.pathname.match(/\/pull\/\d+/)) {
    return;
  }
  
  waitForElements();
}

// Initialize
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}

// Handle navigation changes (for SPA behavior)
let lastUrl = location.href;
new MutationObserver(() => {
  const url = location.href;
  if (url !== lastUrl) {
    lastUrl = url;
    setTimeout(initialize, 500);
  }
}).observe(document, { subtree: true, childList: true });
