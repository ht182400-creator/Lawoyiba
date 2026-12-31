# 仅打包项目文件，排除本机偏好和开发者工具生成的临时数据。
$ErrorActionPreference='Stop'
Push-Location (Join-Path $PSScriptRoot '..')
try {
  node wx-source/build.cjs --check
  if ($LASTEXITCODE) { throw '微信资源未同步' }
  $base=(Resolve-Path 'wx-preview').Path
  $config=Get-Content -LiteralPath 'wx-preview/project.config.json' -Raw -Encoding utf8 | ConvertFrom-Json
  if ($config.appid -ne 'touristappid') { throw '仅允许发布游客配置，请保留自用 AppID 在私人项目中' }
  $target=Join-Path (Get-Location) '冰湾三消-微信小程序-v0.1-开发者工具导入.zip'
  $temp=Join-Path ([IO.Path]::GetTempPath()) ('icebay-wx-'+[guid]::NewGuid())
  New-Item -ItemType Directory -Path $temp | Out-Null
  $archive=Join-Path $temp 'icebay.zip'
  $unpack=Join-Path $temp 'wx-preview'
  $zip=[IO.Compression.ZipFile]::Open($archive,'Create')
  try {
    $files=@('project.config.json','试玩说明.txt')
    $files+=Get-ChildItem -File -Recurse -LiteralPath 'wx-preview/miniprogram' | Where-Object { $_.Extension -in '.js','.json','.wxml','.wxss' } | ForEach-Object { $_.FullName.Substring($base.Length+1).Replace('\','/') }
    foreach($name in $files){
      [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Join-Path $base $name),$name) | Out-Null
    }
  } finally { $zip.Dispose() }
  Expand-Archive -LiteralPath $archive -DestinationPath $unpack
  foreach($name in $files){
    if((Get-FileHash -LiteralPath (Join-Path $unpack $name)).Hash -ne (Get-FileHash -LiteralPath (Join-Path $base $name)).Hash){throw $name}
  }
  Write-Output "PASS archive $($files.Count) files"
  $mods='C:\Program Files (x86)\Tencent\微信web开发者工具\code\package.nw\node_modules'
  if(Test-Path -LiteralPath "$mods\@swc\core"){node wx-source/check-package.cjs $unpack "$mods\@swc\core"}
  else {node wx-source/check-package.cjs $unpack}
  if($LASTEXITCODE){throw '微信项目校验失败'}
  if(Test-Path -LiteralPath "$mods\wcc-exec\wcc.exe"){
    Push-Location (Join-Path $unpack 'miniprogram')
    try {
      & "$mods\wcc-exec\wcc.exe" -d ./pages/bay/index.wxml > $null
      if($LASTEXITCODE){throw 'WXML 编译失败'}
      & "$mods\wcc-exec\wcsc.exe" ./pages/bay/index.wxss > $null
      if($LASTEXITCODE){throw 'WXSS 编译失败'}
      Write-Output 'PASS WeChat WXML + WXSS'
    } finally {Pop-Location}
  }
  node wx-source/verify.cjs $unpack
  if($LASTEXITCODE){throw '棋盘验证失败'}
  if($env:NODE_PATH){
    node wx-source/view-check.cjs $unpack
    if($LASTEXITCODE){throw '画布验证失败'}
  }
  Copy-Item -LiteralPath $archive -Destination $target -Force
  Write-Output 'PASS wx-preview 0.1'
} finally {Pop-Location}
