Unicode True
Name "Parametric Parts Generator 1.4.0 Portable"
OutFile "release/Parametric-Parts-Generator-1.4.0-Portable.exe"
RequestExecutionLevel user
SilentInstall silent
AutoCloseWindow true
SetCompressor zlib
SetOverwrite on
Icon "desktop/icon.ico"
VIProductVersion "1.4.0.0"
VIAddVersionKey "ProductName" "Parametric Parts Generator"
VIAddVersionKey "FileDescription" "Parametric Parts Generator 1.4.0 Portable"
VIAddVersionKey "FileVersion" "1.4.0"
VIAddVersionKey "ProductVersion" "1.4.0"
VIAddVersionKey "LegalCopyright" "Parametric Parts Generator"
Section "Portable"
  InitPluginsDir
  SetShellVarContext current
  StrCmp $PLUGINSDIR "" no_temp_dir
  SetOutPath "$PLUGINSDIR\App"
  ClearErrors
  File /r "release/Parametric-Parts-Generator-1.4.0-Portable/*"
  IfErrors extraction_failed
  ClearErrors
  ExecWait '"$PLUGINSDIR\App\Parametric Parts Generator.exe"' $0
  IfErrors launch_failed
  Goto cleanup
  extraction_failed:
  MessageBox MB_OK|MB_ICONSTOP "Не удалось распаковать приложение во временную папку. Проверьте свободное место и разрешения Windows."
  StrCpy $0 1
  Goto cleanup
  launch_failed:
  MessageBox MB_OK|MB_ICONSTOP "Не удалось запустить Parametric Parts Generator."
  StrCpy $0 1
  cleanup:
  SetOutPath "$TEMP"
  ; Wait briefly for Electron's child processes to release their file handles.
  StrCpy $1 0
  cleanup_retry:
  ClearErrors
  RMDir /r "$PLUGINSDIR\App"
  IfFileExists "$PLUGINSDIR\App\*.*" 0 cleanup_done
  IntOp $1 $1 + 1
  IntCmp $1 20 cleanup_done 0 cleanup_done
  Sleep 250
  Goto cleanup_retry
  cleanup_done:
  SetErrorLevel $0
  Goto portable_done
  no_temp_dir:
  MessageBox MB_OK|MB_ICONSTOP "Не удалось создать временную папку приложения."
  SetErrorLevel 1
  portable_done:
SectionEnd
