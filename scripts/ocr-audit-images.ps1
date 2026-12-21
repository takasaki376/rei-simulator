param([Parameter(Mandatory=$true)][string]$ManifestPath)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Storage.FileAccessMode, Windows.Storage, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Graphics.Imaging.SoftwareBitmap, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime]
$taskBridge = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.IsGenericMethod -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Wait-AuditWinRt($Operation, [Type]$ResultType) {
    $taskResult = $taskBridge.MakeGenericMethod($ResultType).Invoke($null, @($Operation))
    $taskResult.Wait()
    return $taskResult.Result
}
$engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('ja'))
$items = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
foreach ($item in $items) {
    if (Test-Path -LiteralPath $item.output) { continue }
    try {
        $absolute = [System.IO.Path]::GetFullPath($item.input)
        $file = Wait-AuditWinRt ([Windows.Storage.StorageFile]::GetFileFromPathAsync($absolute)) ([Windows.Storage.StorageFile])
        $stream = Wait-AuditWinRt ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
        $decoder = Wait-AuditWinRt ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bitmap = Wait-AuditWinRt ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $result = Wait-AuditWinRt ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])
        $lines = @($result.Lines | ForEach-Object { @{text=$_.Text; words=@($_.Words | ForEach-Object { @{text=$_.Text;x=$_.BoundingRect.X;y=$_.BoundingRect.Y;width=$_.BoundingRect.Width;height=$_.BoundingRect.Height} })} })
        @{input=$item.input;text=$result.Text;lines=$lines;engine='Windows.Media.Ocr ja';note='OCR is a search aid; visually verify the image before declaring layout agreement.'} | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $item.output -Encoding UTF8
        $bitmap.Dispose();$stream.Dispose()
        Write-Output ('OCR '+$item.input)
    } catch { @{input=$item.input;error=$_.Exception.Message} | ConvertTo-Json | Set-Content -LiteralPath $item.output -Encoding UTF8; Write-Output ('FAILED '+$item.input) }
}
