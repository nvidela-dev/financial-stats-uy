This will be a Next.js application, that I will later just host in vercel, users will upload their CSV with their bank statements, and we will parse them and take statistics with it.

For POC, we're only doing Santander, and we will start with credit, but as I get more sample data, we will expand.

The POC will work like:

- Upload credit only, get credit only stats.
- Upload debit only, get debit only stats.
- Upload a single month, get a single month stats
- Upload several months, get cross month stats and graphs

And any combinations of this, so potentially, getting a full picture of my finances by uploading everyhing.

The transactions will be done by categories, which we will most likely have to polish by hand, we will just store information about categories in a json file so we dont have to have a database, once these are established they are incredibly unlikely to change, and if it has to be through code it wont be an issue whatsoever.

Lets use strict typing in typescript.
Lets do iterations of work divided in PRS like its dictated by the context in ~/Hangar/.claude and ~/Hangar/claaude.md
