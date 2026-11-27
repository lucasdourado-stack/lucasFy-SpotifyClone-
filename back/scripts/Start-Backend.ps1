param([switch]$AllowLegacyLaravel11Local)
$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
Set-Location $projectRoot
$localRoot = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Lucasfy'
$tools = Join-Path $localRoot 'tools'
$php = (Get-Command php -ErrorAction SilentlyContinue).Source
if (-not $php) {
    $phpPackage = Get-ChildItem (Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'Microsoft/WinGet/Packages') -Directory -Filter 'PHP.PHP.8.3_*' | Select-Object -First 1
    if ($phpPackage) { $php = Join-Path $phpPackage.FullName 'php.exe' }
}
if (-not $php -or -not (Test-Path $php)) { throw 'Install PHP 8.3 and enable its extensions first. See back/README.md.' }
$env:Path = (Split-Path $php -Parent) + ';' + $tools + ';' + $env:Path
if (-not (Test-Path 'back/.env')) { throw 'Configure back/.env before starting. See back/README.md.' }
$composerConfig = Join-Path $projectRoot 'back/.local/composer'
if (-not (Test-Path "$composerConfig/config.json")) {
    if (-not $AllowLegacyLaravel11Local) { throw 'Laravel 11 has known advisories. Review back/README.md and explicitly use -AllowLegacyLaravel11Local for the scoped local exceptions.' }
    New-Item -ItemType Directory -Force $composerConfig | Out-Null
    $ids = @('PKSA-yxbx-3c9s-cjt9','PKSA-b41t-wbzk-9q51','PKSA-d5tc-s1qs-h781','PKSA-3r5d-mb8f-1qw9','PKSA-m5cs-t1y6-qpcs','PKSA-mdq4-51ck-6kdq','PKSA-q46n-4fdk-zjr4','PKSA-qzrn-rnz3-85w1','PKSA-8qx3-n5y5-vvnd')
    @{ config = @{ audit = @{ ignore = $ids } } } | ConvertTo-Json -Depth 5 | Set-Content "$composerConfig/config.json" -Encoding utf8
}
$env:COMPOSER_HOME = $composerConfig
if (-not (Test-Path 'back/vendor/autoload.php')) {
    & (Join-Path $tools 'composer.cmd') install --working-dir=back --prefer-dist --no-interaction
    if ($LASTEXITCODE -ne 0) { throw 'Composer installation failed.' }
}
$mysqlConfig = Join-Path $localRoot 'mysql/my.ini'
if (-not (Get-NetTCPConnection -State Listen -LocalPort 3306 -ErrorAction SilentlyContinue)) {
    if (-not (Test-Path $mysqlConfig)) { throw 'Configure the native MySQL server first. See back/README.md.' }
    Start-Process -FilePath 'C:/Program Files/MySQL/MySQL Server 8.4/bin/mysqld.exe' -ArgumentList ('--defaults-file="' + $mysqlConfig + '"') -WindowStyle Hidden
    for ($attempt=0; $attempt -lt 30; $attempt++) {
        if (Get-NetTCPConnection -State Listen -LocalPort 3306 -ErrorAction SilentlyContinue) { break }
        Start-Sleep -Seconds 1
    }
}
if (-not (Get-NetTCPConnection -State Listen -LocalPort 8025 -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath (Join-Path $tools 'mailpit/mailpit.exe') -ArgumentList @('--listen','127.0.0.1:8025','--smtp','127.0.0.1:1025','--database',('"' + (Join-Path $localRoot 'mailpit.db') + '"'),'--disable-version-check') -WindowStyle Hidden
}
& $php back/artisan migrate --force
if ($LASTEXITCODE -ne 0) { throw 'Database migrations failed.' }
if (-not (Test-Path 'back/public/storage')) {
    New-Item -ItemType Junction -Path 'back/public/storage' -Target (Join-Path $projectRoot 'back/storage/app/public') | Out-Null
}
$backRoot = Join-Path $projectRoot 'back'
$logs = Join-Path $projectRoot 'back/.local'
if (-not (Get-NetTCPConnection -State Listen -LocalPort 8000 -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath $php -ArgumentList @('artisan','serve','--host=127.0.0.1','--port=8000') -WorkingDirectory $backRoot -WindowStyle Hidden -RedirectStandardOutput "$logs/api-output.log" -RedirectStandardError "$logs/api-error.log"
}
$workerFile = Join-Path $logs 'worker.pid'
$workerRunning = $false
if (Test-Path $workerFile) {
    $workerProcess = Get-Process -Id (Get-Content $workerFile) -ErrorAction SilentlyContinue
    $workerRunning = $workerProcess -and $workerProcess.ProcessName -eq 'php'
}
if (-not $workerRunning) {
    $workerProcess = Start-Process -FilePath $php -ArgumentList @('artisan','queue:work','--sleep=1','--tries=3','--backoff=10') -WorkingDirectory $backRoot -WindowStyle Hidden -RedirectStandardOutput "$logs/worker-output.log" -RedirectStandardError "$logs/worker-error.log" -PassThru
    $workerProcess.Id | Set-Content $workerFile
}
Write-Host 'Native API: http://127.0.0.1:8000/api | Local inbox: http://127.0.0.1:8025'
