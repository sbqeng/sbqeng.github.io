---
title: "I still write the rules. Not for the AI agent. For the day it says, 'You never told me.'"
description: "I write rules for my AI and expect it to skip some of them. I keep writing them anyway, as proof. Here is how I built my blog in one day, and who stayed in charge."
icon: pen
image: /static/images/posts/rules-rulebook.jpg
---

I built this blog in one day, with an AI doing a lot of the typing. I also wrote rules for it, and I knew some of them would be skipped. I kept writing them. This post is about why, and what I learned while doing it.

## Why a blog at all

The blog is there to present my skills and to share my opinions on testing and quality engineering. I also want to share my experience with the quality engineering community around the world. A resume tells people what I did. A blog tells them how I think, and that is the part I want people to see.

## Where the AI was good

Repetitive work is where the AI shines. Give it the same kind of task over and over, such as the same page layout, the same checks or the same small fix in many places, and it gets through them fast.

It worked best once I had shared the context first. Before I asked for any change, I explained the problem, what was already there and what must stay the same. After that it could help solve the problem instead of guessing at it. The same was true at each stage: when I steered it in the right direction early, the results were far better than when I corrected it at the end.

Tip: write the context before the task. Two sentences about what exists and what must not change will save you more time than any clever prompt.

## Where the AI ignored me

![A real excerpt of the rules file, with the rule about the resume highlighted](/static/images/posts/rules-rulebook.jpg)

I keep a file called CLAUDE.md in the project. It holds the rules: how the site is written, what must be tested and what must never be touched. The AI reads it when it starts, and then it skips parts of it, especially when I have to repeat the same instruction several times in a row. That annoyed me more than any bug.

So I write the rules anyway, for three reasons:

1. **They are the proof.** When the AI makes a mistake, I can point to the line I wrote. That is not a way to win an argument. It is a way to fix the problem.
2. **They keep my goal clear.** Writing the rule forces me to decide what "done" means before I start.
3. **They help the next person.** A rule in a file is something a human can read too, and that makes the project easier for everyone.

Tip: keep the rules file short. Put the rules that must never break at the top. Long files get skimmed, by people and by AI.

Tip: when a rule matters for the task in front of you, repeat it in the request. It is annoying to type it again. It is cheaper than fixing a result that broke it.

## Who is in charge

![Six steps: context, title, goal, the AI drafts, I fix and check, I present](/static/images/posts/rules-who-is-in-charge.jpg)

When someone asks whether I built this or the AI did, my answer is simple, and it is the same answer I would give for any team member's work:

- I give the context.
- I give the title and the goal, and I control the goal.
- The AI drafts.
- I fix what is wrong, redo the parts that are not good enough, and verify everything.
- Then I present it, and I take responsibility for it.

The AI did a lot of the typing. I did the deciding, the checking and the presenting.

Tip: before you accept any AI output, check it against the rules file, line by line. If a rule is broken, the output is not finished, no matter how good it looks.

## Under the hood: skills, examples and tools

Some things in this project are technical, so here they are in plain words.

**Skills.** A skill is a folder with a short instruction file (SKILL.md) that explains how to do one kind of job. My project has three: one for writing a blog post, one for sharing a post on social networks, and one for writing tests. A skill is loaded only when the task fits its description, so the AI does not carry every instruction at all times.

**Examples inside a skill.** The instruction file is stronger with examples. The blog skill shows a good title next to a weak one, and the sharing skill shows the texts for each network. An example tells the AI what "good" looks like much faster than a paragraph of rules.

Tip: when a skill gets something wrong, add the correct example to it, not a longer warning.

**Tools during reasoning.** The AI does not only write text. While it works, it can run a command, read the result, and decide the next step from what it found. For example, it changes a page, runs the tests, reads which test failed, and fixes only that one. This loop is the reason the work goes fast, and also the reason it needs a person at the end: the tests can only check what someone thought to write down.

**Connectors.** Some tools reach outside services, such as my scheduling tool for social networks. The AI can create a draft there, but I still approve it before it goes out.

Tip: make the AI show you the result of each tool, not only its conclusion. "All tests pass" is a claim. The test output is evidence.

## So, who built the blog?

The AI built it. Who had to remind it about the manual? Me. And who will be standing in front of the manager when the blog has a problem? Also me, which is why I keep the rules.
