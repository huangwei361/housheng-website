$ErrorActionPreference = 'Continue'
function Get-DirSize($p) {
  try {
    $s = (Get-ChildItem $p -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    return [math]::Round($s / 1GB, 2)
  } catch { return 0 }
}
$paths = @(
  'C:\Users\64549\AppData\Local\Temp',
  'C:\Users\64549\AppData\Local\pip',
  'C:\Users\64549\AppData\Local\npm-cache',
  'C:\Users\64549\AppData\Local\Google',
  'C:\Users\64549\AppData\Local\Microsoft',
  'C:\Users\64549\AppData\Local\Packages',
  'C:\Users\64549\AppData\Roaming',
  'C:\Users\64549\Downloads',
  'C:\Windows\Temp',
  'C:\Users\64549\.npm',
  'C:\Users\64549\.cache',
  'C:\Users\64549\.minimax',
  'C:\Users\64549\.minimax\大健康公司\shop\smoke'
)
foreach ($p in $paths) {
  if (Test-Path $p) {
    $g = Get-DirSize $p
    Write-Output ('{0,8:N2} GB  {1}' -f $g, $p)
  }
}
