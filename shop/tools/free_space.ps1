$ErrorActionPreference = 'Continue'
$smoke = 'C:\Users\64549\.minimax\大健康公司\shop\smoke'
$dest  = 'D:\hs_tmp_shots'
if (-not (Test-Path $dest)) { New-Item -ItemType Directory -Path $dest | Out-Null }
if (Test-Path $smoke) {
  Get-ChildItem $smoke -File | ForEach-Object {
    Move-Item -LiteralPath $_.FullName -Destination $dest -Force -ErrorAction SilentlyContinue
  }
  Write-Output ('smoke moved to D:. remaining in C: = ' + (Get-ChildItem $smoke -Recurse -File -ErrorAction SilentlyContinue | Measure-Object).Count)
}
$tmp = 'C:\Users\64549\AppData\Local\Temp'
$cut = (Get-Date).AddDays(-3)
$freed = 0
Get-ChildItem $tmp -Recurse -File -Force -ErrorAction SilentlyContinue |
  Where-Object { $_.LastWriteTime -lt $cut } |
  ForEach-Object {
    $freed += $_.Length
    Remove-Item -LiteralPath $_.FullName -Force -ErrorAction SilentlyContinue
  }
Write-Output ('Temp freed ~ {0:N0} MB' -f ($freed / 1MB))
Get-ChildItem 'C:\Users\64549\.minimax' -Directory -Recurse -Force -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -like '_chrome_userdata*' } |
  ForEach-Object {
    $s = (Get-ChildItem $_.FullName -Recurse -File -Force -ErrorAction SilentlyContinue | Measure-Object -Property Length -Sum).Sum
    Write-Output ('chrome leftover {0} ({1:N0} MB)' -f $_.FullName, ($s / 1MB))
    Remove-Item -LiteralPath $_.FullName -Recurse -Force -ErrorAction SilentlyContinue
  }
Get-PSDrive C | ForEach-Object { Write-Output ('C free = {0:N2} GB' -f ($_.Free / 1GB)) }
