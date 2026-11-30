' Abre el Gestor JAL sin dejar una ventana negra en pantalla.
' Los avisos y errores los muestra el propio lanzador en el navegador; el registro
' queda en %LOCALAPPDATA%\GestorJAL\registros.
Option Explicit
Dim sh, fso, aqui, args, i
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
aqui = fso.GetParentFolderName(WScript.ScriptFullName)
args = ""
For i = 0 To WScript.Arguments.Count - 1
  args = args & " " & WScript.Arguments(i)
Next
sh.CurrentDirectory = aqui
sh.Run """" & aqui & "\node\node.exe"" """ & aqui & "\lanzador\iniciar.mjs""" & args, 0, False
