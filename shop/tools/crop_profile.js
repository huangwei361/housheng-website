// 分析截图的行剖面,自动定位「店铺导航下沿」和「价格栏上沿」
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const DIR = String.raw`D:\大健康商品`;
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.jpg')).sort();

// 用 PowerShell + System.Drawing 分析指定图片的行统计
function analyze(file) {
  const ps = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile("${DIR}\\${file}")
$w = $img.Width; $h = $img.Height
$bmp = New-Object System.Drawing.Bitmap $img
$rows = @()
for($y=0; $y -lt $h; $y+=10){
  $lum = New-Object double[] $w
  for($x=0; $x -lt $w; $x+=8){
    $c = $bmp.GetPixel($x,$y)
    $lum[[int]($x/8)] = 0.299*$c.R + 0.587*$c.G + 0.114*$c.B
  }
  $mean = ($lum | Measure-Object -Average).Average
  $sd = [Math]::Sqrt((($lum | ForEach-Object { [Math]::Pow($_-$mean,2) } | Measure-Object -Sum).Sum) / $lum.Count)
  $rows += "$y,$([Math]::Round($mean,1)),$([Math]::Round($sd,1))"
}
$bmp.Dispose(); $img.Dispose()
$rows -join "|"
`;
  const out = execFileSync('powershell', ['-NoProfile', '-Command', ps], { maxBuffer: 50 * 1024 * 1024 }).toString();
  return out.trim().split('|').map(s => {
    const [y, mean, sd] = s.split(',').map(Number);
    return { y, mean, sd };
  });
}

// 找候选边界:连续 sd 很低(<18)且长度>40px 的行 = UI 栏
function findBars(rows) {
  const bars = [];
  let start = null;
  for (let i = 0; i < rows.length; i++) {
    const flat = rows[i].sd < 18;
    if (flat && start === null) start = rows[i].y;
    else if (!flat && start !== null) {
      const end = rows[i].y;
      if (end - start >= 40) bars.push({ from: start, to: end, height: end - start });
      start = null;
    }
  }
  return bars;
}

const target = process.argv[2];
const list = target ? [target] : files;
for (const f of list) {
  const rows = analyze(f);
  const bars = findBars(rows);
  console.log(`\n=== ${f} (h=${rows[rows.length-1].y}) ===`);
  console.log('  flat bars (UI候选):', bars.map(b => `${b.from}-${b.to}(${b.height})`).join('  '));
}
