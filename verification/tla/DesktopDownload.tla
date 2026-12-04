-------------------------- MODULE DesktopDownload --------------------------
EXTENDS Naturals
CONSTANT PreserveInstaller
VARIABLES phase, offered, installer, progress, installError
vars == <<phase,offered,installer,progress,installError>>
Versions == {1,2}
Init == /\ phase = "idle" /\ offered = 0 /\ installer = 0
        /\ progress = 0 /\ installError = FALSE
Check == /\ phase \in {"idle","available","downloaded","error"}
         /\ phase' = "checking" /\ installError' = FALSE
         /\ UNCHANGED <<offered,installer,progress>>
Offer(v) == /\ phase = "checking"
            /\ offered' = v /\ installError' = FALSE
            /\ IF installer = v
               THEN /\ phase' = "downloaded" /\ installer' = v /\ progress' = 100
               ELSE /\ phase' = "available" /\ installer' = 0 /\ progress' = 0
EmptyOrCheckFails == /\ phase = "checking"
                     /\ phase' \in (IF installer = 0 THEN {"idle","error"} ELSE {"downloaded"})
                     /\ UNCHANGED <<offered,installer,progress,installError>>
Start == /\ phase = "available" /\ phase' = "downloading" /\ progress' = 0
         /\ UNCHANGED <<offered,installer,installError>>
Complete == /\ phase = "downloading" /\ phase' = "downloaded"
            /\ installer' = offered /\ progress' = 100 /\ installError' = FALSE
            /\ UNCHANGED offered
DownloadFails == /\ phase = "downloading" /\ phase' = "available" /\ progress' = 0
                 /\ UNCHANGED <<offered,installer,installError>>
Progress == /\ (phase = "downloading" \/ installer # 0)
            /\ (~PreserveInstaller \/ installer = 0)
            /\ phase' = "downloading" /\ progress' = 50 /\ installError' = FALSE
            /\ UNCHANGED <<offered,installer>>
InstallFails == /\ phase = "downloaded" /\ installError' = TRUE
                /\ UNCHANGED <<phase,offered,installer,progress>>
Next == Check \/ (\E v \in Versions: Offer(v)) \/ EmptyOrCheckFails \/ Start
        \/ Complete \/ DownloadFails \/ Progress \/ InstallFails
Spec == Init /\ [][Next]_vars
TypeOK == /\ phase \in {"idle","available","checking","downloading","downloaded","error"}
          /\ offered \in 0..2 /\ installer \in 0..2 /\ progress \in {0,50,100}
          /\ installError \in BOOLEAN
InstallerSurvivesProgress == installer = 0 \/
     (phase \in {"downloaded","checking"} /\ installer = offered /\ progress = 100)
============================================================================
