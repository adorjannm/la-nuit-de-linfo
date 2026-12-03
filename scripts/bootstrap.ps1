$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
Push-Location (Join-Path $PSScriptRoot '..')
function Test-Node {
    if (!(Get-Command node.exe -ErrorAction SilentlyContinue) -or !(Get-Command npm.cmd -ErrorAction SilentlyContinue)) { return $false }
    & node.exe -e 'const [m,n]=process.versions.node.split(String.fromCharCode(46)).map(Number); process.exit(m>24 || (m===24 && n>=15) ? 0 : 1)'
    return $LASTEXITCODE -eq 0
}
try {
    if (!(Get-Command git.exe -ErrorAction SilentlyContinue)) { throw 'Install Git for Windows and rerun bootstrap.' }
    if (!(Test-Node) -and (Get-Command winget.exe -ErrorAction SilentlyContinue)) {
        & winget.exe install --id OpenJS.NodeJS.LTS --exact --source winget --accept-package-agreements --accept-source-agreements
        $nodeDir = Join-Path $env:ProgramFiles 'nodejs'
        if (Test-Path "$nodeDir\node.exe") { $env:Path = "$nodeDir;$env:Path" }
    }
    if (!(Test-Node)) {
        $cpu = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
        $arch = switch ($cpu) { 'AMD64' { 'x64' } 'ARM64' { 'arm64' } default { throw "Unsupported CPU $cpu" } }
        $base = 'https://nodejs.org/dist/latest-v24.x'
        $sums = (Invoke-WebRequest "$base/SHASUMS256.txt" -UseBasicParsing).Content
        if ($sums -is [byte[]]) { $sums = [Text.Encoding]::ASCII.GetString($sums) }
        $entry = [regex]::Match([string]$sums, "(?m)^([a-f0-9]{64})\s+(node-v24\.\d+\.\d+-win-$arch\.zip)\s*$")
        if (!$entry.Success) { throw 'Could not identify the official Node.js archive.' }
        $archive = Join-Path ([IO.Path]::GetTempPath()) ("node-" + [guid]::NewGuid() + ".zip")
        try {
            $name = $entry.Groups[2].Value
            Invoke-WebRequest "$base/$name" -OutFile $archive -UseBasicParsing
            if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne $entry.Groups[1].Value) { throw 'Node.js checksum mismatch.' }
            $installDir = Join-Path $env:LOCALAPPDATA 'la-nuit-de-linfo'
            Expand-Archive -LiteralPath $archive -DestinationPath $installDir -Force
            $nodeDir = Join-Path $installDir ([IO.Path]::GetFileNameWithoutExtension($name))
            $env:Path = "$nodeDir;$env:Path"
            Write-Host "For future shells, add this directory to your user PATH: $nodeDir"
        } finally {
            if (Test-Path $archive) { Remove-Item -LiteralPath $archive }
        }
    }
    if (!(Test-Node)) { throw 'Node.js 24.15+ and npm are required.' }
    if (Test-Path 'package-lock.json') { & npm.cmd ci } else { & npm.cmd install }
    if ($LASTEXITCODE) { throw 'Dependency installation failed.' }
    & npm.cmd run setup
    if ($LASTEXITCODE) { throw 'Tool setup failed.' }
} finally {
    Pop-Location
}
