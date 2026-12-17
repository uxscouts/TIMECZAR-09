Because your ecosystem grew to 7 interconnected tables, your database setup script requires a wider hierarchy sequence. 
Use this map to seed your files or script data smoothly:


                 
                  ┌──► [ category ] ───► [ goals ]
                  │         ▲
[ users ] ────────┼─────────┼────────► [ tomato ] ──┐
                  │         │                       ├─► [ link_tom_to_keywords ]
                  ├──► [ keywords ] ────────────────┘
                  │
                  └──► [ todo ]


• Level 1 (The Foundation): Insert records into users first. Nothing functions without a valid User ID.

• Level 2 (User Settings/Categorization): Insert your category, keywords, and todo lists since they only require an existing userid.

• Level 3 (Metrics & Sessions): Insert your goals (requires categoryid) and your tomato entries (requires userid and categoryid).

• Level 4 (The Junction): Insert your link_tom_to_keywords entries last.              
