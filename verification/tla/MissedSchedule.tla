--------------------------- MODULE MissedSchedule ---------------------------
EXTENDS Naturals
CONSTANT GuardSnapshot
VARIABLES enabled, slot, rule, generation, running, poll, editExpected
vars == <<enabled,slot,rule,generation,running,poll,editExpected>>
Rows == {"none","overdue","postponed","futureA","futureB"}
Rules == {"fixedA","fixedB","other"}
NextSlot == IF rule = "fixedA" THEN "futureA" ELSE "futureB"
Init == /\ enabled = TRUE /\ slot = "overdue" /\ rule = "fixedA"
        /\ generation = 1 /\ running = FALSE /\ poll = 0 /\ editExpected = "any"
ReadPoll == /\ poll = 0 /\ enabled /\ slot = "overdue" /\ ~running
            /\ rule = "fixedA" /\ poll' = generation
            /\ UNCHANGED <<enabled,slot,rule,generation,running,editExpected>>
Pause == /\ poll # 0 /\ enabled
         /\ enabled' = FALSE /\ slot' = "none" /\ editExpected' = "none"
         /\ UNCHANGED <<rule,generation,running,poll>>
Delay == /\ poll # 0 /\ enabled
         /\ slot' = "postponed" /\ editExpected' = "postponed"
         /\ UNCHANGED <<enabled,rule,generation,running,poll>>
EditRule == /\ poll # 0 /\ enabled /\ slot = "overdue" /\ rule = "fixedA"
            /\ rule' = "fixedB" /\ editExpected' = IF running THEN slot ELSE "latest-rule"
            /\ UNCHANGED <<enabled,slot,generation,running,poll>>
Replace == /\ poll = 1 /\ generation = 1
           /\ generation' = 2 /\ rule' = "other" /\ slot' = "overdue"
           /\ enabled' = TRUE /\ running' = FALSE /\ editExpected' = "overdue"
           /\ UNCHANGED poll
StartManual == /\ poll # 0 /\ enabled /\ ~running /\ slot = "overdue"
               /\ running' = TRUE /\ editExpected' = "overdue"
               /\ UNCHANGED <<enabled,slot,rule,generation,poll>>
ApplyPoll == /\ poll # 0
             /\ LET applies == enabled /\ poll = generation /\ ~running
                               /\ slot = "overdue" /\ rule \in {"fixedA","fixedB"}
                IN slot' = IF GuardSnapshot THEN (IF applies THEN NextSlot ELSE slot)
                           ELSE "futureA"
             /\ poll' = 0 /\ UNCHANGED <<enabled,rule,generation,running,editExpected>>
Next == ReadPoll \/ Pause \/ Delay \/ EditRule \/ Replace \/ StartManual \/ ApplyPoll
Spec == Init /\ [][Next]_vars
TypeOK == /\ enabled \in BOOLEAN /\ running \in BOOLEAN /\ rule \in Rules
          /\ slot \in Rows /\ generation \in {1,2} /\ poll \in 0..2
          /\ editExpected \in Rows \cup {"any","latest-rule"}
SavedDecision == poll # 0 \/ editExpected = "any" \/
                 IF editExpected = "latest-rule" THEN slot = "futureB" ELSE slot = editExpected
=============================================================================
