---
name: add-action-item
description: Add a job only Brandon can do (an account, a key, a payment, a dashboard setting) to his Action items list in Notion, so the hourly nag catches it. Use whenever a reply asks Brandon to do something himself outside the code.
---

# Add an action item

Brandon's Action items database in Notion is his one to-do list for real-world jobs. A check
reads it every hour and nags him until each item is done, so anything you need him to do
outside the code must land there, or it gets lost in the chat.

## What counts

Add it when only Brandon can do it and work waits on it, or it has a date:

- making an account or signing up for a service
- adding a key, token or secret somewhere
- paying for or buying something
- changing a setting in a dashboard (Cloudflare, Coolify, the Play Console, GitHub settings)

Don't add playtests, PRs to try or design questions: those go on the project's Owner's
checklist (AGENTS.md). Don't add anything you can do yourself.

## Where it goes

- Database: **Action items** (Notion, under My schedule)
- Data source: `collection://4332a9ef-9db2-819c-be3b-000b3c911992`
- Fields:
  - **Name** (title): the job as a short instruction, e.g. "Add the LOGS KV binding to the
    Warchest Pages project"
  - **Due** (date): the real deadline if there is one; otherwise two days from today
  - **Kind** (select): "Do" for almost everything. "Approve" if he only has to say yes, "Decide"
    if he has to choose, "Review" if he has to check something
  - **Project** (select): use an existing option only if it matches (White Poppy, H2H, Unicorn
    Ranch, Kids games, Cozy Lathe). Otherwise leave it empty and start the Name with the
    project in brackets, e.g. "[Warchest] …". Don't create new options.
  - Leave **Done**, **Proof** and **Snoozed** empty: they're Brandon's.

## Steps

1. **Check for a duplicate first.** Query the data source for rows where Done is not checked.
   If an open row already means the same job (even worded differently), don't add a second
   one. If you have something new for it (a link, an earlier deadline), add it to that row's
   page instead.
2. **Add the row** with the Notion tools: Name, Due, Kind and Project as above. In the page body
   write one or two lines on why it's needed, which repo or PR it's for, and a link straight
   to where Brandon does it (the dashboard page, the PR, the sign-up page).
3. **Check it landed**: fetch the new page and make sure the Name and Due are right.
4. **End your reply with the marker line**, exactly:

   `Added to your schedule: <item>, due <date>`

   One line per item if you added several.

## If you can't reach Notion

Some sessions don't have the Notion tools (a cloud session without the connector, or another
agent). Don't loop. End your reply with:

`Not added to your schedule: <item> (<why>)`

so Brandon sees the job in the reply and can add it himself.

## Why the marker line matters

A Stop hook (`.claude/settings.json`) reads your final reply when you finish. It can't see your
tool calls, only the text, so the marker line is its only proof the job was handled. Without
it, the hook sends you back to add the item.
