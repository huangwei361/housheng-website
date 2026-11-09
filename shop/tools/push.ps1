$ErrorActionPreference = 'Continue'
$token = 'GH_TOKEN_FROM_ENV'
$url = "https://$token@github.com/huangwei361/housheng-website.git"
Set-Location 'C:\Users\64549\.minimax\大健康公司'
for ($i = 1; $i -le 6; $i++) {
  Write-Output "--- push attempt $i ---"
  $out = git push $url main 2>&1
  $code = $LASTEXITCODE
  $out | Select-Object -Last 6 | ForEach-Object { Write-Output ("   " + $_) }
  if ($code -eq 0) { Write-Output 'PUSH OK'; break }
  Write-Output "attempt $i failed (exit $code), retry in 6s..."
  Start-Sleep -Seconds 6
}
