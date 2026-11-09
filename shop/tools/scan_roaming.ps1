$ErrorActionPreference = 'Continue'
$root = 'C:\Users\64549\AppData\Roaming'
$rows = @()
Get-ChildItem $root -Directory -Force -ErrorAction SilentlyContinue | ForEach-Object {
  $s = (Get-ChildItem $_.FullName -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
  $rows += [PSCustomObject]@{ GB = [math]::Round($s / 1GB, 2); Path = $_.FullName }
}
$rows | Sort-Object GB -Descending | Select-Object -First 15 | ForEach-Object {
  Write-Output ('{0,8:N2} GB  {1}' -f $_.GB, $_.Path)
}
