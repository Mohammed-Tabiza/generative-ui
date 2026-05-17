$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mock = Start-Process -FilePath "node" -ArgumentList "`"$root\mock\aimock.js`"" -WorkingDirectory $root -PassThru -WindowStyle Hidden

try {
  npm run dev
}
finally {
  if ($mock) {
    Stop-Process -Id $mock.Id -Force -ErrorAction SilentlyContinue
  }
}
