<#
  同步脚本：把「站点页面」下的源文件复制到 website/ 线上目录。

  用法（在任意位置执行）：
    powershell -ExecutionPolicy Bypass -File "大健康与保险\同步到网站.ps1"

  为什么需要它：
    站点页面要放进 website/ 才能正常加载 style.css / logo-mark.svg / darkmode.js 等同目录资源。
    本目录保留一份源文件，便于业务线资料集中查找。两者必须保持一致，改动流程：
      改「站点页面/corporate.html」 → 跑本脚本 → 提交推送
#>

$ErrorActionPreference = 'Stop'

$base     = Split-Path -Parent $MyInvocation.MyCommand.Path
$srcDir   = Join-Path $base '站点页面'
$destDir  = Join-Path (Split-Path -Parent $base) 'website'

if (-not (Test-Path $srcDir)) { throw "源目录不存在: $srcDir" }
if (-not (Test-Path $destDir)) { throw "目标目录不存在: $destDir" }

$copied = 0
Get-ChildItem $srcDir -Filter *.html -File | ForEach-Object {
    $dest = Join-Path $destDir $_.Name
    Copy-Item $_.FullName $dest -Force
    Write-Host "已同步: $($_.Name)  ->  $dest"
    $copied++
}

if ($copied -eq 0) { throw "源目录里没有 .html 文件，未同步任何内容" }
Write-Host "`n完成，共同步 $copied 个文件。" -ForegroundColor Green
