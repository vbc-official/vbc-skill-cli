[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [ValidateSet("search", "info", "install", "list", "stats", "help")]
    [string]$Command = "help",

    [Parameter(Position = 1, ValueFromRemainingArguments = $true)]
    [string[]]$Rest = @()
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$CatalogPath = Join-Path (Split-Path -Parent $PSScriptRoot) "data\catalog.json"

function Get-VbcCatalog {
    if (-not (Test-Path -LiteralPath $CatalogPath)) {
        throw "Catalog file not found: $CatalogPath"
    }
    return (Get-Content -LiteralPath $CatalogPath -Raw -Encoding UTF8 | ConvertFrom-Json)
}

function Resolve-VbcTarget {
    param([string]$Target)
    $homeDir = [Environment]::GetFolderPath("UserProfile")
    $aliases = @{
        "antigravity" = (Join-Path $homeDir ".agents\skills")
        "claude"      = (Join-Path $homeDir ".claude\skills")
        "gemini"      = (Join-Path $homeDir ".gemini\skills")
        "codex"       = (Join-Path $homeDir ".codex\skills")
    }
    if ([string]::IsNullOrWhiteSpace($Target)) {
        return $aliases["antigravity"]
    }
    $key = $Target.ToLowerInvariant()
    if ($aliases.ContainsKey($key)) {
        return $aliases[$key]
    }
    if ($Target.StartsWith("~/") -or $Target.StartsWith("~\")) {
        return (Join-Path $homeDir $Target.Substring(2))
    }
    return $Target
}

switch ($Command) {
    "stats" {
        $catalog = Get-VbcCatalog
        $skills = @($catalog.skills)
        Write-Output ("VBC Skill Catalog v{0} (Total: {1})" -f $catalog.version, $skills.Count)
        Write-Output "`nBy Type:"
        $skills | Group-Object type | Sort-Object Count -Descending | ForEach-Object {
            Write-Output ("  - {0}: {1}" -f $_.Name, $_.Count)
        }
        Write-Output "`nBy Language:"
        $skills | Group-Object lang | Sort-Object Count -Descending | ForEach-Object {
            Write-Output ("  - {0}: {1}" -f $_.Name, $_.Count)
        }
        Write-Output "`nTop Categories:"
        $skills | Group-Object category | Sort-Object Count -Descending | Select-Object -First 12 | ForEach-Object {
            Write-Output ("  - {0}: {1}" -f $_.Name, $_.Count)
        }
    }
    "search" {
        $keyword = ($Rest -join " ").Trim()
        if ([string]::IsNullOrWhiteSpace($keyword)) {
            Write-Error "Usage: Invoke-VbcSkill.ps1 search <keyword>"
            exit 1
        }
        $catalog = Get-VbcCatalog
        $q = $keyword.ToLowerInvariant()
        $matches = @($catalog.skills | Where-Object {
            $hay = (@($_.slug, $_.name, $_.description, $_.category) + @($_.topics)) -join " "
            $hay.ToLowerInvariant().Contains($q)
        })
        Write-Output ("Found {0} skill(s) matching `"{1}`":" -f $matches.Count, $keyword)
        $matches | Select-Object -First 25 | ForEach-Object {
            Write-Output ("- {0} [{1}/{2}] ({3})" -f $_.slug, $_.type, $_.lang, $_.category)
        }
    }
    "info" {
        $slug = if ($Rest.Count -gt 0) { $Rest[0] } else { "" }
        if ([string]::IsNullOrWhiteSpace($slug)) {
            Write-Error "Usage: Invoke-VbcSkill.ps1 info <slug>"
            exit 1
        }
        $catalog = Get-VbcCatalog
        $skill = $catalog.skills | Where-Object { $_.slug -eq $slug } | Select-Object -First 1
        if ($null -eq $skill) {
            Write-Error "Skill not found: $slug"
            exit 1
        }
        Write-Output ("Slug:        {0}" -f $skill.slug)
        Write-Output ("Name:        {0}" -f $skill.name)
        Write-Output ("Type:        {0}" -f $skill.type)
        Write-Output ("Language:    {0}" -f $skill.lang)
        Write-Output ("Category:    {0}" -f $skill.category)
        Write-Output ("Repository:  {0}" -f $skill.repo)
        Write-Output ("Clone:       git clone {0}.git" -f $skill.repo)
        Write-Output ("Topics:      {0}" -f (($skill.topics) -join ", "))
        Write-Output ("Description: {0}" -f $skill.description)
    }
    "list" {
        $category = ""
        $limit = 20
        for ($i = 0; $i -lt $Rest.Count; $i++) {
            if ($Rest[$i] -eq "--category" -and ($i + 1) -lt $Rest.Count) {
                $category = $Rest[$i + 1].ToLowerInvariant()
                $i++
            } elseif ($Rest[$i] -eq "--limit" -and ($i + 1) -lt $Rest.Count) {
                $limit = [int]$Rest[$i + 1]
                $i++
            }
        }
        $catalog = Get-VbcCatalog
        $items = @($catalog.skills)
        if ($category) {
            $items = @($items | Where-Object { $_.category.ToLowerInvariant().Contains($category) })
        }
        $shown = if ($limit -eq 0) { $items } else { @($items | Select-Object -First $limit) }
        Write-Output ("Showing {0} of {1} skill(s):" -f $shown.Count, $items.Count)
        $shown | ForEach-Object {
            Write-Output ("- {0} [{1}/{2}] - {3}" -f $_.slug, $_.type, $_.lang, $_.category)
        }
    }
    "install" {
        $slug = if ($Rest.Count -gt 0) { $Rest[0] } else { "" }
        if ([string]::IsNullOrWhiteSpace($slug)) {
            Write-Error "Usage: Invoke-VbcSkill.ps1 install <slug> [--target <dir>]"
            exit 1
        }
        $target = ""
        for ($i = 1; $i -lt $Rest.Count; $i++) {
            if ($Rest[$i] -eq "--target" -and ($i + 1) -lt $Rest.Count) {
                $target = $Rest[$i + 1]
                $i++
            }
        }
        $catalog = Get-VbcCatalog
        $skill = $catalog.skills | Where-Object { $_.slug -eq $slug } | Select-Object -First 1
        if ($null -eq $skill) {
            Write-Error "Skill not found in catalog: $slug"
            exit 1
        }
        $targetRoot = Resolve-VbcTarget -Target $target
        $destDir = Join-Path $targetRoot $slug
        if (Test-Path -LiteralPath $destDir) {
            Write-Error "Target directory already exists: $destDir"
            exit 1
        }
        New-Item -ItemType Directory -Path $targetRoot -Force | Out-Null
        $repoUrl = "{0}.git" -f $skill.repo
        Write-Output ("Cloning {0} -> {1}" -f $repoUrl, $destDir)
        & git clone --depth 1 $repoUrl $destDir
        exit $LASTEXITCODE
    }
    default {
        Write-Output "Usage: Invoke-VbcSkill.ps1 <search|info|install|list|stats> [args]"
    }
}
