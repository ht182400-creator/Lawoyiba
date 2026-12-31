# 在独立临时文件生成归档，校验成功再替换同版本包。
$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
  node build-hints.cjs
  if ($LASTEXITCODE) { throw '提示表生成失败' }
  node bundle.cjs
  if ($LASTEXITCODE) { throw '打包前端失败' }
  node --test
  if ($LASTEXITCODE) { throw '测试失败' }
  $files = Get-Content -LiteralPath 'offline-files.json' -Raw -Encoding UTF8 | ConvertFrom-Json
  $temporary = Join-Path $PSScriptRoot ("build-" + [guid]::NewGuid() + '.zip')
  Compress-Archive -LiteralPath $files -DestinationPath $temporary
  $archive = [System.IO.Compression.ZipFile]::OpenRead($temporary)
  try {
    foreach ($file in $files) {
      $stream = $archive.GetEntry($file).Open()
      try {
        if ((Get-FileHash -InputStream $stream).Hash -ne (Get-FileHash -LiteralPath $file).Hash) { throw "文件校验失败 $file" }
      } finally { $stream.Dispose() }
    }
  } finally { $archive.Dispose() }
  Move-Item -LiteralPath $temporary -Destination (Join-Path $PSScriptRoot '冰湾三消-v0.13.0-preview.2-离线试玩.zip') -Force
} finally { Pop-Location }
