# 一键部署到 Cloudflare Pages
# 用法：在 PowerShell 里执行  .\deploy-cloudflare.ps1
#      或 .\deploy-cloudflare.ps1 -Project 你的项目名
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
Write-Host "    打开次数统计需要 KV：Dashboard → 该项目 → Settings → Functions → KV namespace bindings，变量名填 RANK" -ForegroundColor DarkGray
