$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
try { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12 } catch {}

$Repo = 'TheProblem-sudo/CS-2.0-Project-ZERO'
$RawBase = "https://raw.githubusercontent.com/$Repo/main/CS2.0"
$InstallRoot = Join-Path $env:LOCALAPPDATA 'PROJECT ZERO Server'
$VersionsRoot = Join-Path $InstallRoot 'versions'
$RuntimeRoot = Join-Path $InstallRoot 'runtime'
$ManifestUrl = "$RawBase/version.json"
$ArchiveUrl = 'https://codeload.github.com/TheProblem-sudo/CS-2.0-Project-ZERO/zip/refs/heads/main'
$ActiveVersionFile = Join-Path $InstallRoot 'active-version.txt'

function Write-Header {
    Clear-Host
    Write-Host ''
    Write-Host '==============================================' -ForegroundColor DarkYellow
    Write-Host '          PROJECT ZERO SERVER' -ForegroundColor Yellow
    Write-Host '       Automatic installer and launcher' -ForegroundColor Gray
    Write-Host '==============================================' -ForegroundColor DarkYellow
    Write-Host ''
}
function Get-RemoteManifest {
    Invoke-RestMethod -Uri ($ManifestUrl + '?t=' + [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) -TimeoutSec 15
}
function Test-NewerVersion([string]$Remote, [string]$Local) {
    try { return ([version]$Remote -gt [version]$Local) } catch { return ($Remote -ne $Local) }
}
function Install-GameVersion($Manifest) {
    $version = [string]$Manifest.version
    if ([string]::IsNullOrWhiteSpace([string]$Manifest.downloadUrl)) { throw 'The update manifest does not contain a download URL.' }
    $tempRoot = Join-Path $env:TEMP ('PZServer-' + [guid]::NewGuid().ToString('N'))
    $zipPath = Join-Path $tempRoot 'game.zip'
    $extractPath = Join-Path $tempRoot 'extract'
    $targetPath = Join-Path $VersionsRoot $version
    New-Item -ItemType Directory -Force -Path $tempRoot,$extractPath,$VersionsRoot | Out-Null
    try {
        Write-Host "Downloading PROJECT ZERO v$version..." -ForegroundColor Cyan
        Invoke-WebRequest -Uri $ArchiveUrl -OutFile $zipPath -UseBasicParsing
        Write-Host 'Extracting game files...' -ForegroundColor Cyan
        Expand-Archive -LiteralPath $zipPath -DestinationPath $extractPath -Force
        $serverFile = Get-ChildItem -LiteralPath $extractPath -Filter 'server.js' -File -Recurse | Where-Object { $_.FullName -match '[\\/]CS2\.0[\\/]Serwer[\\/]server\.js$' } | Select-Object -First 1
        if (-not $serverFile) { throw 'The downloaded archive does not contain CS2.0/Serwer/server.js.' }
        $projectRoot = Split-Path (Split-Path $serverFile.FullName -Parent) -Parent
        $oldConfig = $null
        if (Test-Path $ActiveVersionFile) {
            $oldVersion = (Get-Content $ActiveVersionFile -Raw).Trim()
            $oldConfigPath = Join-Path (Join-Path $VersionsRoot $oldVersion) 'Serwer\config.json'
            if (Test-Path $oldConfigPath) { $oldConfig = Get-Content $oldConfigPath -Raw }
        }
        if (Test-Path $targetPath) { Remove-Item -LiteralPath $targetPath -Recurse -Force }
        New-Item -ItemType Directory -Force -Path $targetPath | Out-Null
        Copy-Item -Path (Join-Path $projectRoot '*') -Destination $targetPath -Recurse -Force
        if ($oldConfig) {
            $configPath = Join-Path $targetPath 'Serwer\config.json'
            $utf8NoBom = New-Object System.Text.UTF8Encoding -ArgumentList $false
            [System.IO.File]::WriteAllText($configPath, $oldConfig, $utf8NoBom)
        }
        Set-Content -LiteralPath $ActiveVersionFile -Value $version -Encoding ASCII
        Write-Host "PROJECT ZERO v$version installed." -ForegroundColor Green
    } finally {
        if (Test-Path $tempRoot) { Remove-Item -LiteralPath $tempRoot -Recurse -Force -ErrorAction SilentlyContinue }
    }
}
function Ensure-NodeRuntime {
    $arch = $env:PROCESSOR_ARCHITECTURE
    if ($arch -eq 'ARM64') { $nodeArch = 'arm64' }
    elseif ($arch -eq 'AMD64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'AMD64') { $nodeArch = 'x64' }
    else { throw 'This automatic Node.js setup currently supports 64-bit Windows (x64 or ARM64).' }
    $nodeExe = Join-Path $RuntimeRoot 'node.exe'
    if (Test-Path $nodeExe) { return $nodeExe }
    New-Item -ItemType Directory -Force -Path $RuntimeRoot | Out-Null
    Write-Host 'Node.js was not found. Downloading a portable Node.js LTS runtime...' -ForegroundColor Cyan
    $index = Invoke-RestMethod -Uri 'https://nodejs.org/dist/index.json' -TimeoutSec 20
    $lts = $index | Where-Object { $_.lts } | Select-Object -First 1
    if (-not $lts) { throw 'Could not find a Node.js LTS release.' }
    $nodeVersion = [string]$lts.version
    $nodeZipName = 'node-' + $nodeVersion + '-win-' + $nodeArch + '.zip'
    $nodeZip = Join-Path $env:TEMP $nodeZipName
    $nodeExtract = Join-Path $env:TEMP ('PZNode-' + [guid]::NewGuid().ToString('N'))
    try {
        Invoke-WebRequest -Uri ('https://nodejs.org/dist/' + $nodeVersion + '/' + $nodeZipName) -OutFile $nodeZip -UseBasicParsing
        Expand-Archive -LiteralPath $nodeZip -DestinationPath $nodeExtract -Force
        $nodeFolder = Get-ChildItem -LiteralPath $nodeExtract -Directory | Select-Object -First 1
        if (-not $nodeFolder -or -not (Test-Path (Join-Path $nodeFolder.FullName 'node.exe'))) { throw 'The Node.js archive is invalid.' }
        Copy-Item -Path (Join-Path $nodeFolder.FullName '*') -Destination $RuntimeRoot -Recurse -Force
    } finally {
        Remove-Item -LiteralPath $nodeZip -Force -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath $nodeExtract -Recurse -Force -ErrorAction SilentlyContinue
    }
    if (-not (Test-Path $nodeExe)) { throw 'Node.js installation did not complete.' }
    return $nodeExe
}

try {
    Write-Header
    New-Item -ItemType Directory -Force -Path $InstallRoot,$VersionsRoot | Out-Null
    $installedVersion = ''
    if (Test-Path $ActiveVersionFile) { $installedVersion = (Get-Content $ActiveVersionFile -Raw).Trim() }
    $activeGamePath = if ($installedVersion) { Join-Path $VersionsRoot $installedVersion } else { '' }
    $hasInstalledGame = $activeGamePath -and (Test-Path (Join-Path $activeGamePath 'Serwer\server.js'))

    Write-Host 'Checking for PROJECT ZERO updates...' -ForegroundColor Cyan
    try {
        $manifest = Get-RemoteManifest
        if (-not $manifest.version -or -not $manifest.downloadUrl) { throw 'Invalid version manifest.' }
        $remoteVersion = [string]$manifest.version
        if (-not $hasInstalledGame) {
            Write-Host 'No local server installation found. First installation is required.' -ForegroundColor Yellow
            Install-GameVersion $manifest
        } elseif (Test-NewerVersion $remoteVersion $installedVersion) {
            Write-Host ''
            Write-Host "UPDATE FOUND: v$installedVersion -> v$remoteVersion" -ForegroundColor Yellow
            if ($manifest.releaseNotes) { Write-Host ([string]$manifest.releaseNotes) -ForegroundColor Gray }
            $answer = Read-Host 'Install this update now? (T/N)'
            if ($answer -match '^(T|TAK|Y|YES)$') {
                Install-GameVersion $manifest
            } else {
                Write-Host "Update skipped. Starting existing version v$installedVersion." -ForegroundColor Yellow
            }
        } else {
            Write-Host "PROJECT ZERO is up to date (v$installedVersion)." -ForegroundColor Green
        }
    } catch {
        if (-not $hasInstalledGame) { throw }
        Write-Host ''
        Write-Host ('Update check/download unavailable: ' + $_.Exception.Message) -ForegroundColor Yellow
        Write-Host "Continuing with installed version v$installedVersion." -ForegroundColor Yellow
    }

    $activeVersion = (Get-Content $ActiveVersionFile -Raw).Trim()
    $gamePath = Join-Path $VersionsRoot $activeVersion
    $serverScript = Join-Path $gamePath 'Serwer\server.js'
    if (-not (Test-Path $serverScript)) { throw "Server files for version $activeVersion are missing." }

    $node = Ensure-NodeRuntime
    Write-Host ''
    Write-Host "Starting PROJECT ZERO v$activeVersion..." -ForegroundColor Green
    Write-Host 'Keep this window open while people are playing.' -ForegroundColor Gray
    Write-Host ''
    Push-Location $gamePath
    try { & $node $serverScript }
    finally { Pop-Location }
} catch {
    Write-Host ''
    Write-Host ('ERROR: ' + $_.Exception.Message) -ForegroundColor Red
    Write-Host 'Check your internet connection and try again.' -ForegroundColor Gray
    exit 1
}
