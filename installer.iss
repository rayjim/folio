; Folio — Inno Setup installer script
; The build passes the version from package.json: ISCC /DAppVer=v2026.12.27b
#ifndef AppVer
  #define AppVer "dev"
#endif
[Setup]
AppName=Folio
AppVersion={#AppVer}
AppPublisher=Folio
DefaultDirName={autopf}\Folio
DefaultGroupName=Folio
OutputDir=dist
OutputBaseFilename=Folio-Setup-{#AppVer}
Compression=lzma
SolidCompression=yes
ArchitecturesInstallIn64BitMode=x64compatible
DisableProgramGroupPage=yes
UninstallDisplayIcon={app}\Folio.exe

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Files]
Source: "dist\win-unpacked\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs

[Icons]
Name: "{autoprograms}\Folio"; Filename: "{app}\Folio.exe"
Name: "{autodesktop}\Folio"; Filename: "{app}\Folio.exe"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"; GroupDescription: "Additional icons:"

[Run]
Filename: "{app}\Folio.exe"; Description: "Launch Folio"; Flags: nowait postinstall skipifsilent
