------------------------ MODULE CursorTaskHistory ------------------------
EXTENDS Naturals
CONSTANT CaptureInstruction
VARIABLES current, status, claimed, history, outcome
vars == <<current,status,claimed,history,outcome>>
Texts == {1,2}
Init == /\ current=1 /\ status="active" /\ claimed=0 /\ history=0 /\ outcome="none"
Claim == /\ status="active" /\ claimed=0 /\ outcome="none" /\ claimed'=current
         /\ UNCHANGED <<current,status,history,outcome>>
OperatorEdit == /\ claimed # 0 /\ outcome="none"
                /\ current' \in Texts /\ status' \in {"active","paused","completed"}
                /\ UNCHANGED <<claimed,history,outcome>>
Deliver(ok) == /\ claimed # 0 /\ outcome="none"
               /\ history'=IF ok \/ CaptureInstruction THEN claimed ELSE current
               /\ outcome'=IF ok THEN "started" ELSE "failed"
               /\ status'=IF ~ok /\ status="active" THEN "paused" ELSE status
               /\ UNCHANGED <<claimed,current>>
Next == Claim \/ OperatorEdit \/ (\E ok \in BOOLEAN: Deliver(ok))
Spec == Init /\ [][Next]_vars
TypeOK == /\ current \in Texts /\ claimed \in 0..2 /\ history \in 0..2
          /\ status \in {"active","paused","completed"} /\ outcome \in {"none","started","failed"}
HistoryMatchesDispatch == outcome="none" \/ history=claimed
========================================================================
