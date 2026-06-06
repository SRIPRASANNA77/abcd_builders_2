# Zero-dependency local web server for Windows PowerShell (TCP Listener version)
$port = 8081
$listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)

$webRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrEmpty($webRoot)) {
    $webRoot = "c:\Users\sripr\Desktop\flutter\abcd_builders_website\wedding"
}

try {
    $listener.Start()
    Write-Host "====================================================" -ForegroundColor Cyan
    Write-Host "  WEDDING SERVICES - CINEMATIC DEV SERVER (TCP)" -ForegroundColor Green
    Write-Host "====================================================" -ForegroundColor Cyan
    Write-Host "Listening on: http://localhost:$port/" -ForegroundColor Yellow
    Write-Host "Web Root: $webRoot" -ForegroundColor Gray
    Write-Host "Press Ctrl+C in this terminal window to stop." -ForegroundColor Red
    Write-Host "====================================================" -ForegroundColor Cyan
    
    # Automatically open the browser to the web server
    Start-Process "http://localhost:$port/"
    
    while ($true) {
        $client = $null
        $stream = $null
        try {
            $client = $listener.AcceptTcpClient()
            $stream = $client.GetStream()
            $stream.ReadTimeout = 1000 # 1 second timeout to prevent blocking on empty connections/probes
            
            # Read the request
            $reader = [System.IO.StreamReader]::new($stream)
            $line = $reader.ReadLine()
            if ($line -and $line -match "GET (\S+) HTTP") {
                $localPath = $Matches[1]
                $localPath = [System.Uri]::UnescapeDataString($localPath)
                $localPath = $localPath.Split('?')[0]
                
                if ($localPath -eq "/") {
                    $localPath = "/index.html"
                }
                
                # Clean path formatting for Windows
                $cleanPath = $localPath.Replace("/", "\").TrimStart("\")
                $filePath = Join-Path $webRoot $cleanPath
                
                if (Test-Path $filePath -PathType Leaf) {
                    $bytes = [System.IO.File]::ReadAllBytes($filePath)
                    
                    # Identify MIME content-type
                    $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                    $contentType = "application/octet-stream"
                    switch ($ext) {
                        ".html" { $contentType = "text/html; charset=utf-8" }
                        ".css"  { $contentType = "text/css; charset=utf-8" }
                        ".js"   { $contentType = "application/javascript; charset=utf-8" }
                        ".png"  { $contentType = "image/png" }
                        ".jpg"  { $contentType = "image/jpeg" }
                        ".jpeg" { $contentType = "image/jpeg" }
                        ".gif"  { $contentType = "image/gif" }
                        ".svg"  { $contentType = "image/svg+xml" }
                    }
                    
                    $header = "HTTP/1.1 200 OK`r`n" +
                              "Content-Type: $contentType`r`n" +
                              "Content-Length: $($bytes.Length)`r`n" +
                              "Connection: close`r`n`r`n"
                    $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                    $stream.Write($bytes, 0, $bytes.Length)
                } else {
                    $msg = "404 Not Found: $localPath"
                    $msgBytes = [System.Text.Encoding]::UTF8.GetBytes($msg)
                    $header = "HTTP/1.1 404 Not Found`r`n" +
                              "Content-Type: text/plain; charset=utf-8`r`n" +
                              "Content-Length: $($msgBytes.Length)`r`n" +
                              "Connection: close`r`n`r`n"
                    $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($header)
                    $stream.Write($headerBytes, 0, $headerBytes.Length)
                    $stream.Write($msgBytes, 0, $msgBytes.Length)
                }
            }
        } catch {
            # Catch timeouts and socket errors to keep server running
            Write-Warning "Connection error: $_"
        } finally {
            if ($stream) { $stream.Close() }
            if ($client) { $client.Close() }
        }
    }
} catch {
    Write-Error $_
} finally {
    $listener.Stop()
}
