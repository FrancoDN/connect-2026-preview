# Deploy dist/ a Hostinger por FTP - Billboard Connect 2026
# Uso (desde la carpeta Connect):
#   $env:FTP_PASS = "TU_PASSWORD"; powershell -ExecutionPolicy Bypass -File .\deploy\deploy-ftp.ps1
# Si no seteas FTP_PASS, el script la pide en pantalla (no queda en el historial).

$ErrorActionPreference = "Stop"

$FtpHost = "ftp.connect.billboard.ar"
$User    = "u566314877.connect"
$Remote  = ""            # el usuario FTP ya entra parado en public_html
$Dist    = Join-Path (Split-Path $PSScriptRoot -Parent) "dist"

if (-not (Test-Path (Join-Path $Dist "index.html"))) {
  Write-Host "No existe dist\index.html - corre 'npm run build' primero." -ForegroundColor Red
  exit 1
}

$Pass = $env:FTP_PASS
if (-not $Pass) {
  $sec = Read-Host "Password FTP de $User" -AsSecureString
  $Pass = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
}

$cred = New-Object System.Net.NetworkCredential($User, $Pass)

function Ftp-Request([string]$path, [string]$method) {
  $uri = "ftp://$FtpHost/" + ($Remote.Trim('/') + '/' + $path.Trim('/')).Trim('/')
  $req = [System.Net.FtpWebRequest]::Create($uri)
  $req.Credentials = $cred
  $req.Method = $method
  $req.UseBinary = $true
  $req.UsePassive = $true
  $req.KeepAlive = $false
  return $req
}

function Ensure-Dir([string]$dir) {
  if (-not $dir) { return }
  try {
    $req = Ftp-Request $dir ([System.Net.WebRequestMethods+Ftp]::MakeDirectory)
    $req.GetResponse().Close()
    Write-Host "  [dir] $dir" -ForegroundColor DarkGray
  } catch { } # ya existe: ok
}

# 1) crear arbol de directorios
$files = Get-ChildItem $Dist -Recurse -File
$dirs = $files |
  ForEach-Object { Split-Path ($_.FullName.Substring($Dist.Length + 1)) -Parent } |
  Where-Object { $_ } | Sort-Object -Unique
Write-Host "Creando directorios..." -ForegroundColor Cyan
foreach ($d in $dirs) {
  $parts = $d -split '\\'
  for ($i = 1; $i -le $parts.Count; $i++) {
    Ensure-Dir (($parts[0..($i-1)] -join '/'))
  }
}

# 2) subir archivos
$total = $files.Count
$n = 0
foreach ($f in $files) {
  $rel = $f.FullName.Substring($Dist.Length + 1) -replace '\\', '/'
  $n++
  $req = Ftp-Request $rel ([System.Net.WebRequestMethods+Ftp]::UploadFile)
  $bytes = [System.IO.File]::ReadAllBytes($f.FullName)
  $req.ContentLength = $bytes.Length
  $stream = $req.GetRequestStream()
  $stream.Write($bytes, 0, $bytes.Length)
  $stream.Close()
  $req.GetResponse().Close()
  $kb = [Math]::Round($bytes.Length / 1024)
  Write-Host ("  [{0}/{1}] {2}  ({3} KB)" -f $n, $total, $rel, $kb)
}

# 3) borrar default.php (placeholder de Hostinger)
try {
  $req = Ftp-Request "default.php" ([System.Net.WebRequestMethods+Ftp]::DeleteFile)
  $req.GetResponse().Close()
  Write-Host "default.php eliminado." -ForegroundColor Yellow
} catch {
  Write-Host "default.php no estaba (ok)." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "LISTO - $total archivos subidos. Revisa https://connect.billboard.ar" -ForegroundColor Green
Write-Host "(Acordate de rotar la password FTP despues de usarla.)"
