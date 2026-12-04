---------------------------- MODULE EffectLease ----------------------------
EXTENDS Naturals
VARIABLES state, owner, count
vars == <<state,owner,count>>
Jobs == {1,2}
Workers == {1,2}
Terminal == {"succeeded","failed","cancelled"}
Init == /\ state = [j \in Jobs |-> "pending"] /\ owner = [j \in Jobs |-> 0]
        /\ count = [j \in Jobs |-> 0]
Claim(j,w) == /\ state[j] = "pending" /\ count[j] < 2
              /\ \A k \in Jobs: (k < j => state[k] \in Terminal) /\ state[k] # "running"
              /\ state' = [state EXCEPT ![j] = "running"] /\ owner' = [owner EXCEPT ![j] = w]
              /\ count' = [count EXCEPT ![j] = @ + 1]
Report(j,w,result) ==
  /\ state[j] = "running" /\ owner[j] = w /\ result \in {"pending","succeeded","failed"}
  /\ (result = "pending" => count[j] < 2)
  /\ state' = [state EXCEPT ![j] = result] /\ owner' = [owner EXCEPT ![j] = 0]
  /\ UNCHANGED count
Stop(j) == /\ state[j] \in {"pending","running"}
           /\ state' = [state EXCEPT ![j] = "cancelled"] /\ owner' = [owner EXCEPT ![j] = 0]
           /\ UNCHANGED count
Recover == /\ \E j \in Jobs: state[j] = "running" \/ (j=2 /\ state[j]="pending")
           /\ state' = [j \in Jobs |->
                 IF j=2 /\ state[j] \in {"pending","running"} THEN "cancelled"
                 ELSE IF j=1 /\ state[j]="running" THEN "pending" ELSE state[j]]
           /\ owner' = [j \in Jobs |-> 0] /\ UNCHANGED count
Next == (\E j \in Jobs, w \in Workers: Claim(j,w) \/ (\E s \in {"pending","succeeded","failed"}: Report(j,w,s)))
        \/ (\E j \in Jobs: Stop(j)) \/ Recover
Spec == Init /\ [][Next]_vars
TypeOK == /\ state \in [Jobs -> Terminal \cup {"pending","running"}]
          /\ owner \in [Jobs -> 0..2] /\ count \in [Jobs -> 0..2]
LeaseMatchesState == \A j \in Jobs: (state[j] = "running") <=> (owner[j] \in Workers)
LaneIsSerial == ~(state[1]="running" /\ state[2]="running")
OrderedAdmission == state[2]="running" => state[1] \in Terminal
============================================================================
