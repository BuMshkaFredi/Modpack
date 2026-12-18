param(
    [Parameter(Mandatory = $true)]
    [string]$MinecraftDir
)

$ErrorActionPreference = "Stop"
$url = "https://github.com/packwiz/packwiz-installer-bootstrap/releases/download/v0.0.3/packwiz-installer-bootstrap.jar"
$expectedSha256 = "a8fbb24dc604278e97f4688e82d3d91a318b98efc08d5dbfcbcbcab6443d116c"

New-Item -ItemType Directory -Force -Path $MinecraftDir | Out-Null
$dest = Join-Path $MinecraftDir "packwiz-installer-bootstrap.jar"

Write-Host "Downloading packwiz-installer-bootstrap.jar v0.0.3..."
Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing

$actual = (Get-FileHash -Path $dest -Algorithm SHA256).Hash.ToLowerInvariant()
if ($actual -ne $expectedSha256) {
    throw "SHA256 mismatch! Expected $expectedSha256, got $actual"
}

Write-Host "OK: $dest (SHA256 verified)"
