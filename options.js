document.addEventListener("DOMContentLoaded", () => {
    const jiraPrefix = document.getElementById("jiraPrefix");
    const jiraBaseUrl = document.getElementById("jiraBaseUrl");
    const messageTemplate = document.getElementById("messageTemplate");
  
    chrome.storage.sync.get(["jiraPrefix", "jiraBaseUrl", "messageTemplate"], (result) => {
      // Remove any existing hyphens when displaying in the input
      jiraPrefix.value = (result.jiraPrefix || "PROJ").replace(/-,/g, ',').replace(/-$/, '');
      jiraBaseUrl.value = result.jiraBaseUrl || "https://your-jira-instance.atlassian.net/browse/";
      messageTemplate.value = result.messageTemplate || `Hi Team, I have created PR for {{jiraUrl}}. Kindly help to review. Thanks.

{{prUrl}}`;
    });
  
    document.getElementById("save").onclick = () => {
      // Clean up and validate JIRA prefixes
      const prefixes = jiraPrefix.value.split(',')
        .map(prefix => prefix.trim())
        .map(prefix => prefix.replace(/-/g, '')) // Remove any existing hyphens
        .filter(prefix => prefix) // Remove empty entries
        .map(prefix => prefix + '-'); // Add hyphen to all prefixes

      if (prefixes.length === 0) {
        alert("Please enter at least one JIRA prefix");
        return;
      }

      const settings = {
        jiraPrefix: prefixes.join(','),
        jiraBaseUrl: jiraBaseUrl.value.trim(),
        messageTemplate: messageTemplate.value.trim()
      };
  
      // Validate JIRA base URL
      if (settings.jiraBaseUrl && !settings.jiraBaseUrl.startsWith('http')) {
        alert("JIRA Base URL must start with http:// or https://");
        return;
      }
  
      // Ensure JIRA base URL ends with /
      if (settings.jiraBaseUrl && !settings.jiraBaseUrl.endsWith('/')) {
        settings.jiraBaseUrl += '/';
      }
  
      chrome.storage.sync.set(settings, () => {
        // Show success feedback
        const button = document.getElementById("save");
        const originalText = button.textContent;
        button.textContent = "Saved!";
        button.style.backgroundColor = "#1a7f37";
        
        setTimeout(() => {
          button.textContent = originalText;
          button.style.backgroundColor = "#1f883d";
        }, 2000);
      });
    };
  });
  