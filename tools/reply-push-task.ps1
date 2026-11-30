# 작업 스케줄러에 「JHBT 답장 알림」 등록 (1분마다 · 로그인한 동안 · 창 없이) · 지우기: -Remove
param([switch]$Remove)
$ErrorActionPreference = 'Stop'
$name = 'JHBT 답장 알림'
if ($Remove) { Unregister-ScheduledTask -TaskName $name -Confirm:$false; "지웠어요: $name"; exit }
$vbs = Join-Path $PSScriptRoot 'reply-push.vbs'
$action = New-ScheduledTaskAction -Execute "$env:WINDIR\System32\wscript.exe" -Argument "//B //Nologo `"$vbs`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date) -RepetitionInterval (New-TimeSpan -Minutes 1)
$set = New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 2) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable
$who = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $name -Action $action -Trigger $trigger -Settings $set -Principal $who -Description '지후배틀: 새 개발자 답장을 받는 사람에게 푸시 알림' -Force | Out-Null
"등록했어요: $name (1분마다)"
