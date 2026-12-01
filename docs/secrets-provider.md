# Secrets Provider

Orbit supports loading credentials from a local `secrets.json` file instead of storing them in the browser. This is ideal for environments with existing credential management (like Windows DPAPI).

## How It Works

1. On startup, Orbit tries to fetch `secrets.json` from the project root
2. If found, credentials are loaded into memory (never persisted to localStorage)
3. Widgets check SecretsProvider first, falling back to localStorage config
4. When you close the browser tab, credentials are gone from memory

## Setup

### Option A — Manual

1. Copy `secrets.example.json` to `secrets.json`
2. Fill in your credentials
3. Start your local server and open Orbit

### Option B — DPAPI (Windows)

If you use DPAPI or another credential store, create a launcher script that injects credentials:

```powershell
# Example: PowerShell launcher for Orbit with DPAPI
# (Assumes your DPAPI script sets environment variables)

# Load your DPAPI secrets into env vars
. .\Get-Secrets.ps1

# Write secrets.json
@{
    jira_pat = $env:JIRA_PAT
    jira_url = $env:JIRA_URL
    jira_username = $env:JIRA_USERNAME
    jira_auth_type = "server"
} | ConvertTo-Json | Out-File -FilePath "./secrets.json" -Encoding UTF8

# Launch Orbit
Start-Process "http://localhost:3000"

# Optional: clean up secrets.json after a delay
Start-Sleep -Seconds 5
Remove-Item "./secrets.json" -ErrorAction SilentlyContinue
```

### Option C — No Secrets File

If `secrets.json` doesn't exist, widgets fall back to their localStorage configuration (configured via the ⚙ settings button). This is the default behavior for simple setups.

## Supported Keys

| Key | Used By | Description |
|-----|---------|-------------|
| `jira_pat` or `jira_token` | Jira widget | API token or Personal Access Token |
| `jira_url` or `jira_base_url` | Jira widget | Jira instance URL |
| `jira_username` or `jira_email` | Jira widget | Username or email for auth |
| `jira_auth_type` | Jira widget | `cloud` or `server` |

Widget authors can add their own keys — see [Creating Widgets](creating-widgets.md) for details.

## Security Notes

- `secrets.json` is gitignored — it should never be committed
- Credentials are held in JavaScript memory only, not in localStorage
- When the tab closes, credentials are gone
- For maximum security, use the PowerShell launcher approach with auto-cleanup
- The file is fetched via HTTP — ensure you're running on localhost or a trusted network

## For Widget Authors

To read from the secrets provider in your widget:

```javascript
init(container, config, instanceId) {
    // Check secrets.json first, fall back to localStorage config
    const apiKey = SecretsProvider.get('my_widget_api_key') || config.apiKey;
    
    if (!apiKey) {
        container.innerHTML = 'Please configure API key via secrets.json or ⚙ settings';
        return;
    }
    
    // Use apiKey...
}
```

Document your widget's supported secret keys in this file.
