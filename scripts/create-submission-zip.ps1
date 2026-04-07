$ErrorActionPreference = "Stop"

$repoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$releaseDir = Join-Path $repoRoot "release"
$zipPath = Join-Path $releaseDir "VocalFlow_Win_Submission.zip"
$stagingRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("vocalflow-win-submission-" + [System.Guid]::NewGuid().ToString("N"))

$excludedDirectories = @(
  ".git",
  "node_modules",
  "release",
  "dist",
  "out"
)

$excludedFilePatterns = @(
  "*.log",
  "*.zip",
  "*.exe",
  "*.blockmap"
)

New-Item -ItemType Directory -Force -Path $releaseDir | Out-Null
New-Item -ItemType Directory -Force -Path $stagingRoot | Out-Null

try {
  Get-ChildItem -LiteralPath $repoRoot -Force | ForEach-Object {
    if ($excludedDirectories -contains $_.Name) {
      return
    }

    foreach ($pattern in $excludedFilePatterns) {
      if ($_.Name -like $pattern) {
        return
      }
    }

    Copy-Item -LiteralPath $_.FullName -Destination $stagingRoot -Recurse -Force
  }

  if (Test-Path -LiteralPath $zipPath) {
    Remove-Item -LiteralPath $zipPath -Force
  }

  Compress-Archive -Path (Join-Path $stagingRoot "*") -DestinationPath $zipPath -Force
  Write-Host "Created $zipPath"
} finally {
  if (Test-Path -LiteralPath $stagingRoot) {
    Remove-Item -LiteralPath $stagingRoot -Recurse -Force
  }
}

