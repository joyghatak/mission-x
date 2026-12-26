param(
    [Parameter(Mandatory = $true)]
    [string]$ArchivePath
)

$ErrorActionPreference = "Stop"

$repoRoot = (Get-Location).Path
$resolvedArchive = (Resolve-Path -LiteralPath $ArchivePath).Path
$tempRoot = Join-Path $env:TEMP ("missionx-pilot-import-" + [guid]::NewGuid().ToString("N"))
$extractRoot = Join-Path $tempRoot "extracted"
$packRoot = Join-Path $extractRoot "MissionX_Pilot_Image_Pack"
$sourceFolder = Join-Path $packRoot "images\01_greenline_student_pg"
$destinationFolder = Join-Path $repoRoot "public\pilot\listings\01_greenline_student_pg"

$approvedFiles = @(
    "01_bedroom_main.webp",
    "03_study_corner.webp",
    "04_kitchen_dining.webp",
    "05_bathroom.webp",
    "06_common_area.webp"
)

try {
    Add-Type -AssemblyName System.IO.Compression.FileSystem

    $zip = [System.IO.Compression.ZipFile]::OpenRead($resolvedArchive)
    try {
        foreach ($entry in $zip.Entries) {
            $parts = $entry.FullName -split "[/\\]"
            if ([System.IO.Path]::IsPathRooted($entry.FullName) -or $parts -contains "..") {
                throw "Unsafe path detected in ZIP: $($entry.FullName)"
            }
        }
    }
    finally {
        $zip.Dispose()
    }

    New-Item -ItemType Directory -Path $extractRoot -Force | Out-Null
    Expand-Archive -LiteralPath $resolvedArchive -DestinationPath $extractRoot -Force

    if (-not (Test-Path -LiteralPath $sourceFolder)) {
        throw "Expected Greenline sample folder was not found in the archive."
    }

    $missing = @($approvedFiles | Where-Object {
        -not (Test-Path -LiteralPath (Join-Path $sourceFolder $_))
    })

    if ($missing.Count -gt 0) {
        throw "The archive is missing approved files: $($missing -join ', ')"
    }

    New-Item -ItemType Directory -Path $destinationFolder -Force | Out-Null

    foreach ($file in $approvedFiles) {
        Copy-Item -LiteralPath (Join-Path $sourceFolder $file) -Destination (Join-Path $destinationFolder $file) -Force
    }

    $copied = @(Get-ChildItem -LiteralPath $destinationFolder -File -Filter "*.webp")
    if ($copied.Count -ne 5) {
        throw "Expected exactly 5 approved Greenline WebP images, found $($copied.Count)."
    }

    Write-Host ""
    Write-Host "Pilot image import complete." -ForegroundColor Green
    Write-Host "Copied 5 reviewed images to:"
    Write-Host $destinationFolder
    Write-Host ""
    Write-Host "The 31 review_needed candidates were deliberately not copied into public assets."
    Write-Host "The 49 missing catalogue slots remain pending further Gemini generation."
}
finally {
    if (Test-Path -LiteralPath $tempRoot) {
        Remove-Item -LiteralPath $tempRoot -Recurse -Force
    }
}
