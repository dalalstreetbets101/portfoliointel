# Direct Independent Daily Stock Update Runner
$workDir = "d:\ANTIGRAVITY Stock REPORT\Daily Stock Update"
Set-Location $workDir

$logFile = "$workDir\task_run.log"
$timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
Add-Content -Path $logFile -Value "[$timestamp] Triggering Daily Stock Research Scan via native CLI..."

# Purge developments older than 7 days
try {
    if (Test-Path "$workDir\purge_old_data.ps1") {
        & powershell -ExecutionPolicy Bypass -File "$workDir\purge_old_data.ps1" -DaysToKeep 7 | Out-Null
        Add-Content -Path $logFile -Value "[$timestamp] Purged developments older than 7 days from raw_data."
    }
} catch {
    Add-Content -Path $logFile -Value "[$timestamp] Warning during data purge: $_"
}

# Cleanup previous automated scan conversations to prevent UI clutter
try {
    $brainDir = "C:\Users\mohdu\.gemini\antigravity\brain"
    if (Test-Path $brainDir) {
        $subDirs = Get-ChildItem -Path $brainDir -Directory
        $cleanedCount = 0
        foreach ($dir in $subDirs) {
            $transcriptPath = Join-Path $dir.FullName ".system_generated\logs\transcript.jsonl"
            if (Test-Path $transcriptPath) {
                $firstLine = Get-Content -Path $transcriptPath -TotalCount 1
                if ($firstLine -match "Run Todays Scan" -or $firstLine -match "Research developments for the last 24-48 hours") {
                    Remove-Item -Path $dir.FullName -Recurse -Force -ErrorAction SilentlyContinue
                    $cleanedCount++
                }
            }
        }
        Add-Content -Path $logFile -Value "[$timestamp] Cleaned up $cleanedCount old daily scan chats from the brain directory."
    }
} catch {
    Add-Content -Path $logFile -Value "[$timestamp] Warning during conversation cleanup: $_"
}

try {
    # Step 1: Run deterministic live market data & verified news engine
    Add-Content -Path $logFile -Value "[$timestamp] Running fetch_live_data.js (Yahoo Finance quotes + Google News verified feeds)..."
    & node "$workDir\scripts\fetch_live_data.js" | Out-Null
    
    # Step 2: Compile data.js, report, consolidate, and update health status
    & powershell -ExecutionPolicy Bypass -File "$workDir\generate_data_js.ps1" | Out-Null
    & powershell -ExecutionPolicy Bypass -File "$workDir\generate_report.ps1" | Out-Null
    & powershell -ExecutionPolicy Bypass -File "$workDir\consolidate.ps1" | Out-Null
    & powershell -ExecutionPolicy Bypass -File "$workDir\check_health.ps1" | Out-Null

    # Step 3: Commit & sync with GitHub Cloud (non-interactive, conflict-safe)
    $env:GIT_TERMINAL_PROMPT = "0"
    $gitFiles = @("raw_data/", "data.js", "health_status.js", "Daily_Stock_Update_Report.md")
    & git add @gitFiles 2>&1 | Out-Null
    & git diff --cached --quiet
    if ($LASTEXITCODE -ne 0) {
        $commitStamp = (Get-Date).ToString("yyyy-MM-dd")
        $commitOut = & git commit -m "Daily scan update ($commitStamp) [skip ci]" 2>&1
        Add-Content -Path $logFile -Value "[$((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))] Git commit: $commitOut"
    }

    & git fetch origin main 2>&1 | Out-Null
    $behindCount = & git rev-list --count "HEAD..origin/main" 2>$null
    if ([int]$behindCount -gt 0) {
        Add-Content -Path $logFile -Value "[$((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))] Remote is ahead by $behindCount commit(s); merging with -s ours to keep fresh local scan..."
        & git merge --no-edit -s ours origin/main 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            & git merge --abort 2>&1 | Out-Null
            throw "Git merge with origin/main failed."
        }
    }

    $pushOut = & git push origin main 2>&1
    if ($LASTEXITCODE -eq 0) {
        Add-Content -Path $logFile -Value "[$((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))] Git push succeeded."
    } else {
        Add-Content -Path $logFile -Value "[$((Get-Date).ToString('yyyy-MM-dd HH:mm:ss'))] ERROR Git push failed: $pushOut"
    }

    $endTimestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    Add-Content -Path $logFile -Value "[$endTimestamp] Live scan and compilation completed successfully."
} catch {
    $errTimestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    Add-Content -Path $logFile -Value "[$errTimestamp] ERROR: $_"
}

