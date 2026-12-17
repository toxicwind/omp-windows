# swap-omp-tau-namespace.ps1
# Replaces the running omp.exe with the __tau_-namespace build.
# Run at next login/startup (after the current omp process has exited).
# Source lives in tau/windows/ (canonical repo after omp-windows consolidation).
$ErrorActionPreference = "Stop"
$target = "C:\Users\beebe\AppData\Local\omp\omp.exe"
$source = "C:\Users\beebe\omp-windows\omp.exe.tau-namespace"
$backup = "C:\Users\beebe\AppData\Local\omp\omp.exe.bak-omp-namespace"

# Fall back to the tau-staged binary if the omp-windows copy is gone (post-consolidation).
if (-not (Test-Path $source)) {
    $tauSource = "C:\Users\beebe\pens\olympus\products\tau\windows\omp.exe.tau-namespace"
    if (Test-Path $tauSource) { $source = $tauSource }
}

if (-not (Test-Path $source)) {
    Write-Output "SKIP: source $source missing"
    exit 0
}
# Refuse to swap while omp is still running
$ompProc = Get-Process -Name "omp" -ErrorAction SilentlyContinue
if ($ompProc) {
    Write-Output "SKIP: omp still running (pid $($ompProc.Id)); will retry next startup"
    exit 0
}
if (Test-Path $target) {
    Copy-Item $target $backup -Force
}
Copy-Item $source $target -Force
Write-Output "SWAPPED: omp.exe -> tau-namespace build ($(Get-Item $target).Length bytes)"
# Remove the one-shot task so it doesn't linger
schtasks /Delete /TN "SwapOmpTauNamespace" /F 2>$null