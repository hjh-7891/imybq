# 一键部署到 Cloudflare Pages（支持云端排行榜）
# 用法：右键 → 使用 PowerShell 运行，或在终端执行  .\deploy-cloudflare.ps1
param(
  [string]$Project = "rocket-quiz"
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

Write-Host "==> 检查登录状态" -ForegroundColor Cyan
npx --yes wrangler@latest whoami
if ($LASTEXITCODE -ne 0) {
  Write-Host "==> 未登录，正在打开浏览器授权（需要 Cloudflare 账号）" -ForegroundColor Yellow
  npx --yes wrangler@latest login
}

Write-Host "==> 发布 $PSScriptRoot 到 Pages 项目 $Project" -ForegroundColor Cyan
npx --yes wrangler@latest pages deploy . --project-name=$Project --commit-dirty=true

Write-Host "==> 完成。访问地址形如 https://$Project.pages.dev" -ForegroundColor Green
Write-Host "    如要启用跨设备排行榜：Dashboard → 该项目 → Settings → Functions → KV namespace bindings，变量名填 RANK" -ForegroundColor DarkGray
