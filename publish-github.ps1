Set-Location -Path $PSScriptRoot
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  mrik-study-app -> GitHub + GitHub Pages" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Check git
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[WARN] Git is not installed." -ForegroundColor Yellow
    Write-Host "Installing Git automatically via winget..."
    winget install --id Git.Git -e --source winget --accept-source-agreements --accept-package-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    if ((Test-Path "C:\Program Files\Git\cmd") -and ($env:Path -notlike "*Git\cmd*")) {
        $env:Path += ";C:\Program Files\Git\cmd"
    }
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        Write-Host "[ERROR] Could not find git after installation." -ForegroundColor Red
        Write-Host "Close this window and run publish-github.bat again (or install Git manually)."
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# 2. Check gh (GitHub CLI)
if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
    Write-Host "[WARN] GitHub CLI (gh) is not installed." -ForegroundColor Yellow
    Write-Host "Trying to install GitHub CLI via winget..."
    winget install --id GitHub.cli --accept-source-agreements --accept-package-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path","User")
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
        Write-Host "[ERROR] Could not find gh automatically." -ForegroundColor Red
        Write-Host "Close this window, open a new one, and run publish-github.bat again."
        Read-Host "Press Enter to exit"
        exit 1
    }
}

# 3. Auth check
Write-Host "[1/5] Checking GitHub login..." -ForegroundColor Green
gh auth status *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Sign in to your GitHub account in the browser..." -ForegroundColor Yellow
    gh auth login -h github.com -w
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] GitHub login failed." -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
}

$ghUser = (gh api user --jq ".login").Trim()
Write-Host "    Logged in as: $ghUser" -ForegroundColor Cyan

# 4. Git init & commit
Write-Host "[2/5] Preparing Git repository..." -ForegroundColor Green
if (-not (Test-Path ".git")) {
    git init -b main
}
if (-not (git config user.name)) {
    git config user.name "$ghUser"
}
if (-not (git config user.email)) {
    $ghId = (gh api user --jq ".id").Trim()
    git config user.email "${ghId}+${ghUser}@users.noreply.github.com"
}
git add .
git commit -m "Deploy mrik-study-app with iPhone support"

# 5. Create repo & push
Write-Host "[3/5] Uploading to GitHub ($ghUser/mrik-study-app)..." -ForegroundColor Green
gh repo view "$ghUser/mrik-study-app" *> $null
if ($LASTEXITCODE -ne 0) {
    gh repo create mrik-study-app --public --source=. --remote=origin --push
} else {
    git remote get-url origin *> $null
    if ($LASTEXITCODE -ne 0) {
        gh repo set-default "$ghUser/mrik-study-app"
    }
    git branch -M main
    git push -u origin main
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Push failed. Check messages above." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# 6. Enable GitHub Pages (workflow)
Write-Host "[4/5] Enabling GitHub Pages..." -ForegroundColor Green
gh api -X POST "repos/$ghUser/mrik-study-app/pages" -f "build_type=workflow" *> $null
if ($LASTEXITCODE -ne 0) {
    gh api -X PUT "repos/$ghUser/mrik-study-app/pages" -f "build_type=workflow" *> $null
}

# 7. Show final URL
Write-Host "[5/5] Done!" -ForegroundColor Green
Write-Host ""
$pagesUrl = gh api "repos/$ghUser/mrik-study-app/pages" --jq ".html_url" 2>$null
if (-not $pagesUrl) {
    $pagesUrl = "https://$ghUser.github.io/mrik-study-app/"
}
Write-Host "Open on iPhone in Safari (wait ~1 min for first build):" -ForegroundColor Cyan
Write-Host "  $pagesUrl" -ForegroundColor Yellow
Write-Host ""
Read-Host "Press Enter to close"
