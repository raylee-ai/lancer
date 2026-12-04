----------------------- MODULE CursorWorktreeLease -----------------------
EXTENDS Naturals, FiniteSets
Holders == {1,2}
VARIABLES reader, writer, readers, mutating
vars == <<reader,writer,readers,mutating>>
Init == /\ reader = [h \in Holders |-> "unused"] /\ writer = "unused"
        /\ readers = 0 /\ mutating = FALSE
BeginRead(h) == /\ reader[h]="unused" /\ ~mutating
                /\ reader'=[reader EXCEPT ![h]="held"] /\ readers'=readers+1
                /\ UNCHANGED <<writer,mutating>>
EndRead(h) == /\ reader[h] # "unused"
              /\ readers'=IF reader[h]="held" THEN readers-1 ELSE readers
              /\ reader'=[reader EXCEPT ![h]="released"] /\ UNCHANGED <<writer,mutating>>
BeginWrite == /\ writer = "unused" /\ ~mutating /\ readers=0
              /\ writer'="held" /\ mutating'=TRUE /\ UNCHANGED <<reader,readers>>
EndWrite == /\ writer # "unused" /\ writer'="released" /\ mutating'=FALSE
            /\ UNCHANGED <<reader,readers>>
Next == (\E h \in Holders: BeginRead(h) \/ EndRead(h)) \/ BeginWrite \/ EndWrite
Spec == Init /\ [][Next]_vars
TypeOK == /\ reader \in [Holders -> {"unused","held","released"}]
          /\ writer \in {"unused","held","released"} /\ readers \in 0..2 /\ mutating \in BOOLEAN
AccountsMatch == /\ readers = Cardinality({h \in Holders : reader[h]="held"})
                 /\ mutating = (writer = "held")
MutationExcludesReaders == ~(mutating /\ readers>0)
========================================================================
