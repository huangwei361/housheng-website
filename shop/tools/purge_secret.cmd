@echo off
REM 从 git 历史中清除硬编码密钥的通用工具
REM 用法: purge_secret.cmd <commit-range> <file1> [file2 ...]
REM      例: purge_secret.cmd 77ef3b1..HEAD shop/tools/push.js
REM 会在每个 commit 上把匹配 ghp_/ark-/sk- 前缀的密钥替换为 GH_TOKEN_FROM_ENV
setlocal
cd /d "%~dp0..\.."
set "RANGE=%~1"
shift
set "FILES="
:loop
if "%~1"=="" goto run
set "FILES=%FILES% %1"
shift
goto loop
:run
set "CMD="
for %%F in (%FILES%) do set "CMD=!CMD! sed -i -E 's/(ghp_|ark-|sk-)[A-Za-z0-9_-]{16,}/GH_TOKEN_FROM_ENV/g' %%F 2>/dev/null || true;^"
echo rewriting %RANGE%
git filter-branch -f --tree-filter "%CMD%" %RANGE%
echo ---- RESULT ----
git log --oneline -3
echo ---- leftover secrets ----
git grep -n -E "(ghp_|ark-|sk-)[A-Za-z0-9_-]{16,}" HEAD || echo clean
