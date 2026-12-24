# Powershell script to extract and read sheets from PKS Servidumbre y Camara.xlsx
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$excelPath = "d:\SGajardo\Google Drive\Antigravity\terracon-pwa\PKS Servidumbre y Camara.xlsx"
$tempDir = Join-Path $env:TEMP "excel_extract_temp"
$tempExcelCopy = Join-Path $env:TEMP "excel_temp_copy.xlsx"

if (Test-Path $tempDir) {
    Remove-Item -Path $tempDir -Recurse -Force
}
New-Item -Path $tempDir -ItemType Directory | Out-Null

# Copy to temp file to avoid locking issues
if (Test-Path $tempExcelCopy) {
    Remove-Item -Path $tempExcelCopy -Force
}
Copy-Item -Path $excelPath -Destination $tempExcelCopy -Force

# Extract xlsx copy as a zip file
[System.IO.Compression.ZipFile]::ExtractToDirectory($tempExcelCopy, $tempDir)

# Load workbook.xml to get sheet names and their relation IDs
[xml]$workbookXml = Get-Content (Join-Path $tempDir "xl\workbook.xml")
$sheets = $workbookXml.workbook.sheets.sheet

# Load workbook.xml.rels to map relation IDs to worksheet files
[xml]$workbookRels = Get-Content (Join-Path $tempDir "xl\_rels\workbook.xml.rels")
$relMap = @{}
foreach ($rel in $workbookRels.Relationships.Relationship) {
    $relMap[$rel.Id] = $rel.Target
}

# Load shared strings
$sharedStrings = @()
if (Test-Path (Join-Path $tempDir "xl\sharedStrings.xml")) {
    [xml]$ssXml = Get-Content (Join-Path $tempDir "xl\sharedStrings.xml")
    foreach ($si in $ssXml.sst.si) {
        # si can have t (text) or multiple r (rich text runs) containing t
        if ($si.t) {
            $sharedStrings += $si.t.'#text'
        } elseif ($si.r) {
            $textRun = ""
            foreach ($r in $si.r) {
                $textRun += $r.t.'#text'
            }
            $sharedStrings += $textRun
        } else {
            $sharedStrings += ""
        }
    }
}

# Function to get cell value (resolve shared string if needed)
function Get-CellValue($c) {
    if (-not $c) { return $null }
    $val = $c.v
    if ($c.t -eq "s" -and $val -ne $null) {
        return $sharedStrings[[int]$val]
    }
    return $val
}

# Let's map sheet name to worksheet data
foreach ($sheet in $sheets) {
    $sheetName = $sheet.name
    $relId = $sheet.'r:id'
    $targetFile = $relMap[$relId]
    $worksheetPath = Join-Path $tempDir "xl\$targetFile"
    
    if (Test-Path $worksheetPath) {
        [xml]$wsXml = Get-Content $worksheetPath
        
        Write-Output "=== SHEET: $sheetName ==="
        
        # Rows and cells
        $rows = $wsXml.worksheet.sheetData.row
        
        # Let's read first 50 rows
        $rowCount = 0
        foreach ($row in $rows) {
            $rowCount++
            if ($rowCount -gt 50) {
                Write-Output "... (truncated, total rows: $($rows.Count))"
                break
            }
            
            $cellValues = @()
            foreach ($c in $row.c) {
                $cellValues += Get-CellValue $c
            }
            
            Write-Output "Row $($row.r): $($cellValues -join ' | ')"
        }
        Write-Output ""
    }
}

# Clean up
Remove-Item -Path $tempDir -Recurse -Force
