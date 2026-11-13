# omp-mirror.ps1 — Windows-side shim for the omp config mirror.
# Invokes the WSL mirror script (which owns the rsync logic). Use from PowerShell:
#   powershell -File C:\Users\beebe\.local\bin\omp-mirror.ps1
$wslScript = "/home/beebe/.local/bin/omp-mirror.sh"
$args = $args -join ' '
& wsl.exe -e bash -lc "bash $wslScript $args"
exit $LASTEXITCODE