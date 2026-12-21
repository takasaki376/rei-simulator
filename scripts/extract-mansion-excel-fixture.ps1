param([string]$Workbook = '', [string]$Output = 'scripts/fixtures/mansion-excel.json')
$ErrorActionPreference = 'Stop'
if (-not $Workbook) { $Workbook = (Get-ChildItem -LiteralPath mansion -Filter *.xlsx | Select-Object -First 1).FullName }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$bookZip = [IO.Compression.ZipFile]::OpenRead((Resolve-Path -LiteralPath $Workbook))
try {
 function Read-BookXml([string]$Entry) {
  $reader = [IO.StreamReader]::new($bookZip.GetEntry($Entry).Open())
  try { return [xml]$reader.ReadToEnd() } finally { $reader.Dispose() }
 }
 $sharedEntry = $bookZip.GetEntry('xl/sharedStrings.xml')
 $shared = if ($sharedEntry) { @((Read-BookXml 'xl/sharedStrings.xml').sst.si | ForEach-Object { $_.InnerText }) } else { @() }
 function Cell-Value($Cell) {
  if ($null -eq $Cell) { return $null }
  if ($Cell.t -eq 's') { return $shared[[int]$Cell.v] }
  if ($Cell.t -eq 'inlineStr') { return $Cell.is.InnerText }
  if ($null -eq $Cell.v -or $Cell.v -eq '') { return $null }
  if ($Cell.t -eq 'str') { return [string]$Cell.v }
  return [double]::Parse([string]$Cell.v, [Globalization.CultureInfo]::InvariantCulture)
 }
 $sim = Read-BookXml 'xl/worksheets/sheet2.xml'
 $cells = @{}; foreach ($row in $sim.worksheet.sheetData.row) { foreach ($cell in $row.c) { $cells[$cell.r] = $cell } }
 $model = Get-Content -LiteralPath src/data/mansion/app-model.json -Raw | ConvertFrom-Json -AsHashtable
 $inputValues = [ordered]@{ region=(Cell-Value $cells.B7); purchasePrice=(Cell-Value $cells.B8); age=(Cell-Value $cells.B9); area=(Cell-Value $cells.B10); walkMinutes=(Cell-Value $cells.B11); marketGrowth=(Cell-Value $cells.B13); scenario=(Cell-Value $cells.B14); marketMode=(Cell-Value $cells.B15); cohort=(Cell-Value $cells.B16); baseYear=(Cell-Value $cells.B17) }
 $rows = @(foreach ($r in 22..27) { [ordered]@{ years=(Cell-Value $cells["A$r"]); ageFactor=(Cell-Value $cells["D$r"]); marketFactor=(Cell-Value $cells["E$r"]); price=(Cell-Value $cells["F$r"]); retention=(Cell-Value $cells["G$r"]); declineAmount=(Cell-Value $cells["H$r"]); averageAnnualDecline=(Cell-Value $cells["I$r"]); referenceLow=(Cell-Value $cells["J$r"]); referenceHigh=(Cell-Value $cells["K$r"]); nearbyStart=(Cell-Value $cells["N$r"]); nearbyEnd=(Cell-Value $cells["O$r"]) } })
 function Column-Number([string]$Address) { $n=0; foreach ($char in ($Address -replace '\d','').ToCharArray()) { $n=$n*26+[int]$char-64 }; return $n }
 $curves = Read-BookXml 'xl/worksheets/sheet3.xml'; $checked=0
 foreach ($row in $curves.worksheet.sheetData.row) {
  if ([int]$row.r -lt 7) { continue }
  $keyCell = $row.c | Where-Object { $_.r -eq "A$($row.r)" } | Select-Object -First 1
  $key = Cell-Value $keyCell
  if (-not $key -or -not $model.profiles.ContainsKey($key)) { throw "Curve missing: $key" }
  $profile = $model.profiles[$key]
  foreach ($cell in $row.c) {
   $col = Column-Number $cell.r; $expected = $null
   if ($col -ge 12 -and $col -le 132) { $expected = $profile.index[$col-12] }
   elseif ($col -ge 133 -and $col -le 253) { $expected = $profile.nearby[$col-133] }
   elseif ($col -eq 6) { $expected = $profile.referenceArea }
   elseif ($col -eq 7) { $expected = $profile.areaAgeCoefficient }
   elseif ($col -eq 10) { $expected = $profile.errorFactors[0] }
   elseif ($col -eq 11) { $expected = $profile.errorFactors[1] }
   if ($null -ne $expected -and [Math]::Abs((Cell-Value $cell)-$expected) -gt 1e-10*[Math]::Max(1,[Math]::Abs($expected))) { throw "Excel/model mismatch $key $($cell.r)" }
  }
  $checked++
 }
 if ($checked -ne $model.profiles.Count) { throw 'Profile count mismatch' }
 $fixture = [ordered]@{ workbookName=[IO.Path]::GetFileName($Workbook); workbookSha256=(Get-FileHash -LiteralPath $Workbook -Algorithm SHA256).Hash.ToLower(); modelVersion=$model.modelVersion; sourceCoverage=$model.sourceCoverage; verifiedCurveCount=$checked; input=$inputValues; rows=$rows }
 $fixture | ConvertTo-Json -Depth 15 | Set-Content -LiteralPath $Output -Encoding utf8
 Write-Output "Excel/model curves matched: $checked; cached simulator results saved to $Output"
} finally { $bookZip.Dispose() }
