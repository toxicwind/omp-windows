#include <windows.h>
#include <shlwapi.h>
#include <stdio.h>
#include <stdlib.h>
static wchar_t TARGET[1024];
static int TARGETSET = 0;
static void setTarget(const wchar_t* name) {
    wchar_t* p;
    if (wcscmp(name, L"g++.exe")==0 || wcscmp(name,L"gcc.exe")==0 || wcscmp(name,L"gdb.exe")==0 || wcscmp(name,L"mingw32-make.exe")==0 || wcscmp(name,L"ar.exe")==0 || wcscmp(name,L"strip.exe")==0 || wcscmp(name,L"objdump.exe")==0 || wcscmp(name,L"ld.exe")==0 || wcscmp(name,L"windres.exe")==0 || wcscmp(name,L"dlltool.exe")==0) {
        p = wcsrchr(name, L'.'); if (p) *p = 0;
        swprintf(TARGET, 1024, L"C:\\Users\\beebe\\tools\\mingw64\\mingw64\\bin\\%s.exe", name);
        TARGETSET = 1;
    } else if (wcscmp(name, L"pwsh.exe")==0) {
        wcscpy(TARGET, L"C:\\Users\\beebe\\tools\\powershell7\\pwsh.exe");
        TARGETSET = 1;
    }
}
int wmain() {
    int argc; wchar_t** argv = CommandLineToArgvW(GetCommandLineW(), &argc);
    if (!argc) return 0;
    wchar_t buf[MAX_PATH]; wchar_t exe[MAX_PATH];
    GetModuleFileNameW(NULL, buf, MAX_PATH);
    wchar_t* base = wcsrchr(buf, L'\\'); base = (base?base+1:buf);
    setTarget(base);
    LocalFree(argv);
    if (!TARGETSET) { fwprintf(stderr, L"mg-launcher: no mapping for %s\n", base); return 127; }
    /* rebuild command line: target + original args (argv[1..]) */
    size_t need = wcslen(TARGET) + 2;
    for (int i = 1; i < argc; i++) { need += wcslen(argv[i]) + 3; if (wcschr(argv[i], L' ')||wcschr(argv[i],L'\t')) need += 2; }
    wchar_t* cmd = (wchar_t*)calloc(need + 8, sizeof(wchar_t));
    wchar_t* w = cmd;
    for (int i = 0; i < argc; i++) {
        if (i == 0) { w += swprintf(w, 64, L"\"%s\" ", TARGET); continue; }
        int quote = wcschr(argv[i], L' ')||wcschr(argv[i],L'\t');
        if (quote) *w++ = L'"';
        w += wcscpy(w, argv[i]) - w;
        if (quote) *w++ = L'"';
        *w++ = L' ';
    }
    *w = 0;
    STARTUPINFOW si = { sizeof(si) };
    PROCESS_INFORMATION pi = {0};
    if (!CreateProcessW(TARGET, cmd, NULL, NULL, TRUE, 0, NULL, NULL, &si, &pi)) {
        fwprintf(stderr, L"mg-launcher: CreateProcess failed: %lu\n", GetLastError()); return 126;
    }
    WaitForSingleObject(pi.hProcess, INFINITE);
    DWORD code = 0; GetExitCodeProcess(pi.hProcess, &code);
    CloseHandle(pi.hProcess); CloseHandle(pi.hThread);
    return (int)code;
}
