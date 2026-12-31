<#
.SYNOPSIS
  统一测试入口：语法检查 + 全量单元测试 + 离线试玩包一致性校验。
.DESCRIPTION
  生成带毫秒时间戳的分层日志（DEBUG/INFO/PASS/WARN/FAIL），未通过行标红，
  日志文件按日期时间命名保存在 logs/ 目录下，不写入本机绝对路径或用户信息。
#>
[CmdletBinding()]
param([switch]$Browser)

$ErrorActionPreference = 'Continue'
# 统一子进程输出编码，避免 node --test 的中文与符号在管道中乱码
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$root = $PSScriptRoot
Set-Location -LiteralPath $root
$logDir = Join-Path $root 'logs'
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$stamp = Get-Date -Format 'yyyyMMdd_HHmmss'
$logRel = "logs/test_$stamp.log"
$logPath = Join-Path $root $logRel
$script:passCount = 0
$script:failCount = 0
$red = [char]27 + '[31m'
$reset = [char]27 + '[0m'

# 写入分层日志；FAIL 同时标红输出到控制台与文件
function Write-TestLog {
  param(
    [ValidateSet('DEBUG', 'INFO', 'WARN', 'FAIL', 'PASS')]
    [string]$Level,
    [string]$Message
  )
  $line = '[{0}] {1,-5} {2}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss.fff'), $Level, $Message
  $out = if ($Level -eq 'FAIL') { "$red$line$reset" } else { $line }
  Add-Content -Path $logPath -Value $out -Encoding UTF8
  Write-Output $out
}

# 执行子进程并按行分级记录输出
function Invoke-Check {
  param([string]$Name, [string]$Exe, [string[]]$Arguments)
  Write-TestLog 'DEBUG' ("开始 {0}: {1} {2}" -f $Name, $Exe, ($Arguments -join ' '))
  $output = & $Exe @Arguments 2>&1
  $code = $LASTEXITCODE
  foreach ($item in $output) {
    $text = ([string]$item).Replace($root, '.')
    if ($text -cmatch '^\s*✔|^\s*ok\b') {
      Write-TestLog 'PASS' ("{0} :: {1}" -f $Name, $text)
    }
    elseif ($text -cmatch '^\s*✖|^\s*×|^\s*not ok\b|AssertionError|Error:|ℹ fail [1-9]\d*') {
      Write-TestLog 'FAIL' ("{0} :: {1}" -f $Name, $text)
    }
    else {
      Write-TestLog 'INFO' ("{0} :: {1}" -f $Name, $text)
    }
  }
  if ($code -ne 0) {
    $script:failCount++
    Write-TestLog 'FAIL' ("{0} 退出码 {1}" -f $Name, $code)
  }
  else {
    $script:passCount++
    Write-TestLog 'INFO' ("{0} 完成，退出码 0" -f $Name)
  }
}

Write-TestLog 'INFO' '=== 语法检查 + 单元测试 + 离线包一致性校验 ==='
Write-TestLog 'DEBUG' ("Node 版本: {0}" -f (& node --version))

# 阶段一：逐文件语法检查
$sources = @(Get-ChildItem -Path $root -File | Where-Object { $_.Extension -in '.js', '.mjs', '.cjs' } | Sort-Object Name)
foreach ($file in $sources) {
  Invoke-Check -Name '语法检查' -Exe 'node' -Arguments @('--check', $file.Name)
}

# 阶段二：全量单元测试（node:test 内置运行器）
Invoke-Check -Name '单元测试' -Exe 'node' -Arguments @('--test')

Invoke-Check -Name '文档目录' -Exe 'node' -Arguments @('check-docs.cjs')
Invoke-Check -Name '提示表' -Exe 'node' -Arguments @('build-hints.cjs','--check')
Invoke-Check -Name '前端包' -Exe 'node' -Arguments @('bundle.cjs','--check')
if ($Browser) { Invoke-Check -Name '浏览器' -Exe 'node' -Arguments @('browser-check.cjs') }

# 阶段三：离线试玩包与工作区同名文件逐字节比对
$zipName = '冰湾三消-v0.13.0-preview.3-离线试玩.zip'
$zipPath = Join-Path $root $zipName
try {
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = [System.IO.Compression.ZipFile]::OpenRead($zipPath)
  try {
    $files = Get-Content -LiteralPath 'offline-files.json' -Raw -Encoding UTF8 | ConvertFrom-Json
    if (Compare-Object -ReferenceObject $files -DifferenceObject $zip.Entries.FullName -CaseSensitive) { throw '压缩包文件清单不一致' }
    foreach ($entry in $zip.Entries) {
      $target = Join-Path $root $entry.FullName
      if (-not (Test-Path $target)) {
        $script:failCount++
        Write-TestLog 'FAIL' ("离线包 :: 缺少工作区文件 {0}" -f $entry.FullName)
        continue
      }
      $stream = $entry.Open()
      $ms = New-Object System.IO.MemoryStream
      try { $stream.CopyTo($ms) } finally { $stream.Dispose() }
      $zipB64 = [Convert]::ToBase64String($ms.ToArray())
      $ms.Dispose()
      $localB64 = [Convert]::ToBase64String([System.IO.File]::ReadAllBytes($target))
      if ($zipB64 -ceq $localB64) {
        $script:passCount++
        Write-TestLog 'PASS' ("离线包 :: 一致 {0}" -f $entry.FullName)
      }
      else {
        $script:failCount++
        Write-TestLog 'FAIL' ("离线包 :: 内容不一致 {0}" -f $entry.FullName)
      }
    }
  }
  finally { $zip.Dispose() }
}
catch {
  $script:failCount++
  Write-TestLog 'FAIL' ("离线包校验异常: {0}" -f $_.Exception.Message)
}

Write-TestLog 'INFO' ("汇总: 通过 {0} 项, 失败 {1} 项" -f $script:passCount, $script:failCount)
Write-TestLog 'INFO' ("日志: {0}" -f $logRel)
if ($script:failCount -gt 0) {
  Write-TestLog 'FAIL' '测试未全部通过'
  exit 1
}
Write-TestLog 'PASS' '全部检查通过'
exit 0
