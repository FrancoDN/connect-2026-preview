# ------------------------------------------------------------------
# Deploy de dist/ a connect.billboard.ar por FTP (Hostinger)
#
# USO (PowerShell, parado en la carpeta Connect):
#   $env:FTP_PASS = "TU_CONTRASEÑA"     # <- la escribís vos, no queda en ningún archivo
#   powershell -ExecutionPolicy Bypass -File .\deploy\deploy-ftp.ps1
#
# La contraseña se lee de la variable de entorno de TU sesión y nunca
# se guarda en disco. Cerrá la terminal al terminar (o corré:
#   Remove-Item Env:\FTP_PASS ).
# ------------------------------------------------------------------

$FTP_HOST = "ftp.connect.billboard.ar"
$FTP_USER = "u566314877.connect"
# La cuenta FTP del subdominio entra directo a su public_html.
# Si al probar ves que entra un nivel más arriba, cambiá esto por:
#   "/domains/connect.billboard.ar/public_html"
$REMOTE_DIR = "/"

if (-not $env:FTP_PASS) {
  Write-Host "Falta la contraseña. Corré primero:  `$env:FTP_PASS = `"...`"" -ForegroundColor Yellow
  exit 1
}

$dist = Join-Path $PSScriptRoot "..\dist"
if (-not (Test-Path (Join-Path $dist "index.html"))) {
  Write-Host "No existe dist\index.html — corré 'npm run build' primero." -ForegroundColor Yellow
  exit 1
}

$files = Get-ChildItem -Path $dist -Recurse -File
Write-Host "Subiendo $($files.Count) archivos a $FTP_HOST$REMOTE_DIR ..." -ForegroundColor Cyan

$ok = 0
foreach ($f in $files) {
  $rel = $f.FullName.Substring((Resolve-Path $dist).Path.Length + 1) -replace "\\", "/"
  $url = "ftp://$FTP_HOST$REMOTE_DIR$rel" -replace "(?<!:)//+", "/" -replace "^ftp:/", "ftp://"
  & curl.exe --silent --show-error --ssl-reqd --ftp-create-dirs `
      --user "$FTP_USER`:$env:FTP_PASS" -T $f.FullName $url
  if ($LASTEXITCODE -eq 0) {
    $ok++
    Write-Host "  ok  $rel"
  } else {
    Write-Host "  FALLÓ  $rel (exit $LASTEXITCODE)" -ForegroundColor Red
  }
}

Write-Host ""
if ($ok -eq $files.Count) {
  Write-Host "Listo: $ok/$($files.Count) archivos subidos. Abrí https://connect.billboard.ar" -ForegroundColor Green
} else {
  Write-Host "Subidos $ok de $($files.Count). Revisá los fallidos arriba." -ForegroundColor Yellow
}
