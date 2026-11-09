// 裁剪商品海报 + 压缩 + 生成对比图
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SRC = String.raw`D:\大健康商品`;
const OUT = String.raw`C:\Users\64549\.minimax\大健康公司\shop\smoke\cropped`;
const SHEET = String.raw`C:\Users\64549\.minimax\大健康公司\shop\smoke\crop_sheet.png`;

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
else fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const files = fs.readdirSync(SRC).filter(f => f.endsWith('.jpg')).sort();

// 裁剪参数:分两批
// 批次 A(第1-31张,弹窗海报版式): 顶部避开弹窗头部品牌条与X按钮
// 批次 B(第32张起,全屏大图版式): 保留完整标题文案
const W = 1080;
const BATCH_A = { top: 800, bot: 1740 };
const BATCH_B = { top: 690, bot: 1735 };

files.forEach((f, i) => {
  const num = String(i + 1).padStart(2, '0');
  const cfg = i < 31 ? BATCH_A : BATCH_B;
  const TOP = cfg.top, BOT = cfg.bot;
  const CROP_H = BOT - TOP;
  const src = path.join(SRC, f);
  const dst = path.join(OUT, `${num}_${f.replace(/^微信图片_\d+_/, '').replace('_4.jpg', '.jpg')}`);

  const ps = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile("${src}")
$bmp = New-Object System.Drawing.Bitmap ${W}, ${CROP_H}
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle 0,0,${W},${CROP_H}), (New-Object System.Drawing.Rectangle 0,${TOP},${W},${CROP_H}), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
# 缩到 720 宽 + JPEG 质量 82
$w2 = 720; $h2 = [int](${CROP_H} * 720 / ${W})
$small = New-Object System.Drawing.Bitmap $w2, $h2
$g2 = [System.Drawing.Graphics]::FromImage($small)
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g2.DrawImage($bmp, 0, 0, $w2, $h2)
$g2.Dispose()
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$ep = New-Object System.Drawing.Imaging.EncoderParameters 1
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 82
$small.Save("${dst}", $codec, $ep)
$small.Dispose(); $bmp.Dispose(); $img.Dispose()
`;
  execFileSync('powershell', ['-NoProfile', '-Command', ps], { maxBuffer: 20 * 1024 * 1024 });
  console.log(`${num} ${f} -> ${path.basename(dst)} ${(fs.statSync(dst).size / 1024).toFixed(0)}KB`);
});

// 对比图
const thumbs = fs.readdirSync(OUT).filter(f => f.endsWith('.jpg')).sort();
const cols = 6, tw = 200, th = 333, lh = 20;
const rows = Math.ceil(thumbs.length / cols);
const ps2 = `
Add-Type -AssemblyName System.Drawing
$W = ${cols * tw}; $H = ${rows * ($th + $lh)}
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255,245,245,245))
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$font = New-Object System.Drawing.Font("Arial", 11, [System.Drawing.FontStyle]::Bold)
$i = 0
${thumbs.map(f => `
$img = [System.Drawing.Image]::FromFile("${path.join(OUT, f).replace(/\\/g, '\\\\')}")
$col = $i % ${cols}; $row = [Math]::Floor($i / ${cols})
$x = $col * ${tw}; $y = $row * ${th + $lh}
$g.DrawImage($img, $x, $y, ${tw}, ${th})
$img.Dispose()
$g.FillRectangle([System.Drawing.Brushes]::White, $x, ($y + ${th}), ${tw}, ${lh})
$g.DrawString("${f.split('_')[0]}", $font, [System.Drawing.Brushes]::Black, ($x+4), ($y+${th}+3))
$i++
`).join('\n')}
$g.Dispose()
$bmp.Save("${SHEET}", [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
`;
execFileSync('powershell', ['-NoProfile', '-Command', ps2], { maxBuffer: 20 * 1024 * 1024 });
console.log('\nSheet ->', SHEET);
