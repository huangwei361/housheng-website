param(
  [string]$Src = "",
  [string]$Out = "",
  [int]$Cols = 6,
  [int]$Tw = 200,
  [int]$Th = 333,
  [int]$Lh = 20
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
if(-not $Src){ $Src = Join-Path $PSScriptRoot "..\smoke\cropped" }
if(-not $Out){ $Out = Join-Path $PSScriptRoot "..\smoke\crop_sheet.png" }
$files = Get-ChildItem $Src -Filter "*.jpg" | Sort-Object Name
$rows = [Math]::Ceiling($files.Count / $Cols)
$W = $Cols * $Tw
$H = $rows * ($Th + $Lh)
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::FromArgb(255,245,245,245))
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$font = New-Object System.Drawing.Font("Arial", 11, [System.Drawing.FontStyle]::Bold)
for($i = 0; $i -lt $files.Count; $i++){
  $img = [System.Drawing.Image]::FromFile($files[$i].FullName)
  $col = $i % $Cols
  $row = [Math]::Floor($i / $Cols)
  $x = $col * $Tw
  $y = $row * ($Th + $Lh)
  $g.DrawImage($img, $x, $y, $Tw, $Th)
  $img.Dispose()
  $g.FillRectangle([System.Drawing.Brushes]::White, $x, ($y + $Th), $Tw, $Lh)
  $g.DrawString(($files[$i].BaseName.Split('_')[0]), $font, [System.Drawing.Brushes]::Black, ($x + 4), ($y + $Th + 3))
}
$g.Dispose()
$bmp.Save($Out, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()
Write-Output "saved $Out ($($files.Count) images, ${W}x${H})"
