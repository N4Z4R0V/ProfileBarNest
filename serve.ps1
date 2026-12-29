# Lokalny serwer (bez Node i Pythona): http://localhost:8090
param([int]$Port = 8090, [switch]$Open)
$root = [IO.Path]::GetFullPath($PSScriptRoot)
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.png'='image/png'; '.svg'='image/svg+xml' }
$listener = [Net.HttpListener]::new()
$listener.Prefixes.Add("http://localhost:$Port/")
try { $listener.Start() } catch {
  Write-Host "Port $Port jest zajety. Moze aplikacja juz dziala w innym oknie."
  if ($Open) { Start-Process "http://localhost:$Port/" }
  exit 1
}
if ($Open) { Start-Process "http://localhost:$Port/" }
Write-Host "http://localhost:$Port/  (Ctrl+C konczy)"
try {
  while ($listener.IsListening) {
    $task = $listener.GetContextAsync()
    while (-not $task.Wait(300)) {}
    $context = $task.Result
    try {
      $path = [Uri]::UnescapeDataString($context.Request.Url.AbsolutePath).TrimStart('/')
      if (-not $path) { $path = 'index.html' }
      $file = [IO.Path]::GetFullPath((Join-Path $root $path))
      if ($file.StartsWith($root + [IO.Path]::DirectorySeparatorChar) -and (Test-Path -LiteralPath $file -PathType Leaf)) {
        $bytes = [IO.File]::ReadAllBytes($file)
        $type = $types[[IO.Path]::GetExtension($file)]
        if ($type) { $context.Response.ContentType = $type }
        $context.Response.Headers.Add('Cache-Control', 'no-cache')
        $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      } else { $context.Response.StatusCode = 404 }
    } catch {} finally { $context.Response.Close() }
  }
} finally { $listener.Stop() }
