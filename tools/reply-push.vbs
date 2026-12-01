Rem Runs reply-push.js without a window (Task Scheduler, every minute)
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
a = sh.Run("node """ & dir & "\reply-push.js"" --auto", 0, True)
Rem Then sends push jobs written in the in-game developer tools
b = sh.Run("node """ & dir & "\push-jobs.js"" --auto", 0, True)
If a <> 0 Then WScript.Quit a
WScript.Quit b
