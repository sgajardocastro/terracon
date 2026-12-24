# Corrected COM Excel reader script
$excelPath = "d:\SGajardo\Google Drive\Antigravity\terracon-pwa\PKS Servidumbre y Camara.xlsx"

try {
    $excel = New-Object -ComObject Excel.Application
    $excel.Visible = $false
    $excel.DisplayAlerts = $false
    
    # Open the workbook (ReadOnly = true)
    $workbook = $excel.Workbooks.Open($excelPath, 0, $true)
    
    foreach ($sheet in $workbook.Worksheets) {
        Write-Output "=== SHEET: $($sheet.Name) ==="
        for ($r = 1; $r -le 50; $r++) {
            $rowValues = @()
            for ($c = 1; $c -le 10; $c++) {
                $val = $sheet.Cells.Item($r, $c).Value2
                if ($val -ne $null) {
                    $rowValues += [string]$val
                } else {
                    $rowValues += ""
                }
            }
            # Only print if row is not completely empty
            $nonEmpty = $rowValues | Where-Object { $_ -ne "" }
            if ($nonEmpty) {
                Write-Output "Row `$($r): $($rowValues -join ' | ')"
            }
        }
        Write-Output ""
    }
    
    $workbook.Close($false)
    $excel.Quit()
} catch {
    Write-Output "Error: $($_.Exception.Message)"
} finally {
    if ($excel) {
        [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
    }
}
