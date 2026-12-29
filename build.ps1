# Generuje styles.css. Parametr -Watch przebudowuje po kazdej zmianie.
param([switch]$Watch)
Set-Location $PSScriptRoot
$tw = '.\tailwindcss.exe'
if (-not (Test-Path $tw)) { $tw = '..\szablon\tailwindcss.exe' }
if (-not (Test-Path $tw)) { Write-Host 'Brak tailwindcss.exe'; exit 1 }
$extra = if ($Watch) { '--watch' } else { '--minify' }
& $tw -i src/theme.css -o styles.css $extra
