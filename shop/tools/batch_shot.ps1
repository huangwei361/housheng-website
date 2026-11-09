$ErrorActionPreference = 'Continue'
$tools = 'C:\Users\64549\.minimax\大健康公司\shop\tools'
$out   = 'C:\Users\64549\.minimax\大健康公司\shop\smoke'
$jobs = @(
  @{u='http://127.0.0.1:8899/website/index.html';                  f='v6_home.png';   w=1440; h=3400},
  @{u='http://127.0.0.1:8899/website/shop/product.html';           f='v6_list.png';   w=1440; h=1800},
  @{u='http://127.0.0.1:8899/website/shop/detail.html?id=synutra-protein-red'; f='v6_detail.png'; w=1440; h=1400},
  @{u='http://127.0.0.1:8899/website/biz-nutrition.html';          f='v6_biz.png';    w=1440; h=2100}
)
foreach ($j in $jobs) {
  Write-Output "--- $($j.f) ---"
  node "$tools\shot.js" $j.u "$out\$($j.f)" $j.w $j.h 2>&1 | Select-Object -Last 1
}
