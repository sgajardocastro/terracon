# Export Excel sheets to JSON files using fixed column mapping and sheet indexes
$excelPath = "d:\SGajardo\Google Drive\Antigravity\terracon-pwa\PKS Servidumbre y Camara.xlsx"
$tempExcelCopy = Join-Path $env:TEMP "excel_temp_copy_export.xlsx"

# Copy to avoid file lock
if (Test-Path $tempExcelCopy) {
    Remove-Item -Path $tempExcelCopy -Force
}
Copy-Item -Path $excelPath -Destination $tempExcelCopy -Force

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    
    $workbook = $excel.Workbooks.Open($tempExcelCopy, 0, $true)
    
    # 1) Export PKS Servidumbre (Sheet 3)
    $sheet3 = $workbook.Worksheets.Item(3)
    $servidumbreData = @()
    
    # Column 2 (B) is Oleoducto, Column 3 (C) is PK'S Correspondiente, Column 4 (D) is PK S (miles), Column 5 (E) is PK'S
    for ($r = 4; $r -le 5000; $r++) {
        $oleoductoVal = $sheet3.Cells.Item($r, 2).Value2
        if ($null -eq $oleoductoVal -or [string]::IsNullOrWhiteSpace([string]$oleoductoVal)) {
            $nextOleo = $sheet3.Cells.Item($r+1, 2).Value2
            if ($null -eq $nextOleo) { break }
            continue
        }
        
        $pkCorrespondiente = $sheet3.Cells.Item($r, 3).Value2
        $pkMiles = $sheet3.Cells.Item($r, 4).Value2
        $pkString = $sheet3.Cells.Item($r, 5).Value2
        
        $servidumbreData += [PSCustomObject]@{
            oleoducto = [string]$oleoductoVal
            pkCorrespondiente = if ($null -ne $pkCorrespondiente) { [double]$pkCorrespondiente } else { $null }
            pkMiles = if ($null -ne $pkMiles) { [double]$pkMiles } else { $null }
            pk = [string]$pkString
        }
    }
    
    $servidumbreData | ConvertTo-Json -Depth 5 | Out-File "d:\SGajardo\Google Drive\Antigravity\terracon-pwa\src\data\pksServidumbre.json" -Encoding utf8
    Write-Output "Exported $($servidumbreData.Count) rows to pksServidumbre.json"
    
    # 2) Export PKS- Cámaras (Sheet 4)
    $sheet4 = $workbook.Worksheets.Item(4)
    $camarasData = @()
    
    # Column 1 (A) is Camara, Column 2 (B) is Oleoducto, Column 3 (C) is Línea, Column 4 (D) is PK
    for ($r = 2; $r -le 2000; $r++) {
        $camaraVal = $sheet4.Cells.Item($r, 1).Value2
        if ($null -eq $camaraVal -or [string]::IsNullOrWhiteSpace([string]$camaraVal)) {
            $nextCam = $sheet4.Cells.Item($r+1, 1).Value2
            if ($null -eq $nextCam) { break }
            continue
        }
        
        $oleoducto = $sheet4.Cells.Item($r, 2).Value2
        $linea = $sheet4.Cells.Item($r, 3).Value2
        $pk = $sheet4.Cells.Item($r, 4).Value2
        
        $camarasData += [PSCustomObject]@{
            camara = [string]$camaraVal
            oleoducto = [string]$oleoducto
            linea = [string]$linea
            pk = [string]$pk
        }
    }
    
    $camarasData | ConvertTo-Json -Depth 5 | Out-File "d:\SGajardo\Google Drive\Antigravity\terracon-pwa\src\data\pksCamaras.json" -Encoding utf8
    Write-Output "Exported $($camarasData.Count) rows to pksCamaras.json"
    
    $workbook.Close($false)
    $excel.Quit()
} catch {
    Write-Output "Error: $($_.Exception.Message)"
} finally {
    if ($excel) {
        [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
    }
    if (Test-Path $tempExcelCopy) {
        Remove-Item $tempExcelCopy -Force
    }
}
