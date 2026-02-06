# GitHub PR Message Generator

A Chrome extension that automatically generates customizable PR messages with JIRA ticket links and project references from GitHub PR pages.

## Features

- 🎯 **Smart Branch Parsing**: Automatically extracts JIRA ticket numbers from branch names like `feature/PROJ-123-description` or `bugfix/PROJ-456-fix`
- 🔗 **JIRA Integration**: Creates direct links to JIRA tickets
- 📝 **Customizable Templates**: Fully customizable message templates with variable substitution
- 🏗️ **Project Detection**: Automatically detects project name from GitHub repository
- 📋 **One-Click Copy**: Copies generated message to clipboard with visual feedback
- ⚙️ **Native GitHub UI**: Button styling matches GitHub's native interface
- ⚙️ **Configurable Settings**: Easy-to-use options page for customization
- 🏷️ **PR Title Extraction**: Automatically extracts PR title (without JIRA ticket number)

## Installation

1. Download or clone this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension directory
5. The extension will be installed and ready to use

## Usage

### Basic Usage

1. Navigate to any GitHub Pull Request page
2. Look for the "Generate PR Message" button in the PR header
3. Click the button to generate and copy the PR message to your clipboard
4. Paste the message wherever you need it (Slack, email, etc.)

### Configuration

1. Right-click the extension icon and select "Options" (or go to `chrome://extensions/` and click "Options")
2. Configure the following settings:

#### JIRA Ticket Prefix
- Set your JIRA project prefix (e.g., `PROJ-`, `TICKET-`)
- This is used to identify ticket numbers in branch names

#### JIRA Base URL
- Set your JIRA instance URL (e.g., `https://your-company.atlassian.net/browse/`)
- Used to create direct links to JIRA tickets

#### Message Template
- Customize your PR message template using variables
- Available variables:
  - `{{jiraTicket}}` - JIRA ticket number only (e.g., `PROJ-123`)
  - `{{jiraUrl}}` - JIRA ticket URL only (e.g., `https://jira.../PROJ-123`)
  - `{{projectName}}` - Project name extracted from GitHub
  - `{{prUrl}}` - Current PR URL
  - `{{prTitle}}` - PR title without JIRA ticket number (e.g., `Add user authentication`)

### Example Output

For a branch named `feature/PROJ-9815-implement-new-feature` with PR title "PROJ-9815 - Implement new user authentication feature" on repository `awesome-project`, the extension generates:

```
Hi Team, I have created PR for https://your-jira.atlassian.net/browse/PROJ-9815. Kindly help to review. Thanks.

https://github.com/company/awesome-project/pull/123
```

## Supported Branch Formats

The extension supports various branch naming conventions:

- `feature/PROJ-123-description`
- `bugfix/PROJ-456-fix-issue`
- `hotfix/PROJ-789-urgent-fix`
- `PROJ-123-simple-format`
- `PROJ-456` (minimal format)

## Default Template

```
Hi Team, I have created PR for {{jiraUrl}}. Kindly help to review. Thanks.

{{prUrl}}
```

## Customization Examples

### With PR Title Template
```
Hi Team, I have created PR "{{prTitle}}" for {{jiraTicket}} ({{jiraUrl}}). Kindly help to review. Thanks.

Project: {{projectName}}
PR: {{prUrl}}
```

### With Ticket Number Template
```
Hi Team, I have created PR for {{jiraTicket}} ({{jiraUrl}}). Kindly help to review. Thanks.

Project: {{projectName}}
PR: {{prUrl}}
```

### Slack-friendly Template
```
🚀 New PR ready for review!

**Title**: {{prTitle}}
**JIRA**: {{jiraUrl}}
**Project**: {{projectName}}
**PR**: {{prUrl}}

Please review when you have a chance. Thanks! 🙏
```

### Formal Email Template
```
Dear Team,

I have submitted a pull request titled "{{prTitle}}" for {{jiraTicket}} in the {{projectName}} project.

JIRA Ticket: {{jiraUrl}}
Pull Request: {{prUrl}}

Please review the changes at your earliest convenience.

Best regards
```

## Troubleshooting

### Button Not Appearing
- Refresh the GitHub PR page
- Check that you're on a valid PR URL (`https://github.com/*/pull/*`)
- Ensure the extension is enabled in Chrome

### JIRA Ticket Not Found
- Verify your branch name includes the JIRA prefix (e.g., `PROJ-123`)
- Check that the JIRA prefix in settings matches your branch naming convention
- Supported formats: `feature/PREFIX-123-description` or `PREFIX-123`

### Links Not Working
- Ensure the JIRA Base URL is correctly configured in settings
- URL should include the protocol (`https://`) and end with `/browse/`

## Development

### File Structure
```
├── manifest.json          # Extension manifest
├── content.js             # Main content script
├── styles.css             # Button styling
├── options.html           # Settings page
├── options.js             # Settings functionality
├── icons/
│   └── icon.png          # Extension icon
└── README.md             # This file
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly on different GitHub PR pages
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).

## Version History

### v2.1
- Added PR title extraction with automatic JIRA ticket number removal
- Enhanced message template system with `{{prTitle}}` variable
- Improved title parsing for cleaner output

### v2.0
- Added project name extraction from GitHub
- Improved branch parsing for feature/bugfix prefixes
- Added JIRA base URL configuration
- Enhanced message template system
- Better error handling and user feedback
- Native GitHub UI styling
- Separated CSS from JavaScript
- Updated default template format
- Changed default JIRA prefix to PROJ-

### v1.0
- Initial release
- Basic JIRA ticket extraction
- Simple message generation 