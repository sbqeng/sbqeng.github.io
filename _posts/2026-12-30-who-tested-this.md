---
title: '"Who tested this?!" I shouted, alone, at my own website'
description: Testing is my job, and my own website could not find my resume. A small bug, a small trick and 321 checks.
icon: link
image: /static/images/posts/broken-link.jpg
---

If you have ever sent somebody a link and heard "it does not open", this story is for you. This time the somebody was me.

On my website you can click "Online Resume" in the menu. The page slides down to my resume, and the address at the top changes to `/resume`. It looks tidy. It looks like something you can copy and send to a recruiter.

So I opened that address directly, the way a recruiter would. I got a page that said 404.

404 is the internet's way of saying "never heard of him". I was looking for my own resume, on my own website, and nobody there knew me.

"Who tested this?!" I shouted. I was alone, so the list of suspects was short.

I realized that this was a clear bug. I had not written a test for it, and I had not tested it myself before merging to master, which is the version of the website that everybody sees.

Testing is my job. If a colleague did this, I would leave a very polite comment. This time I had to leave it to myself.

## Two ways to the same place

My website is one long page. The resume is not a separate page, it is a place further down. When you click the menu, you are already inside, and the page simply scrolls to the right spot.

When you open the link, nobody is inside yet. GitHub, which hosts my website, gets a request for something called "resume". It looks through my files, finds nothing with that name, and answers honestly: there is no such thing.

![The same address, two answers: a click in the menu shows my resume, opening the address directly shows a 404 page](/static/images/posts/same-address-two-answers.jpg)

Both sides did exactly what they were asked to do. That is typical for bugs. Everybody follows the rules, and the visitor stands outside in the rain.

## The receptionist

I could not change how GitHub works. But GitHub lets me write my own 404 page, and that was enough.

Think of a receptionist who used to say "no such person here" and go back to the crossword. Now the receptionist has a short list of names. Somebody asks for "resume"? It is on the list, please come in, second half of the page. Somebody asks for a name that is not on the list? Then it is still a polite 404.

The visitor does not notice any of this. The page opens in the right place, and the address still says `/resume`.

## An empty toolbox

The link worked, but the real problem was still there: nothing would have warned me. My own website had no automated tests. An automated test is a small program that checks a bigger one, so that a person does not have to do it by hand every time.

A tester without tests is like a handyman who arrives with an empty toolbox. He is on time, he is friendly, and he can look at your broken pipe together with you.

So I filled the box. The first tests were about this very bug. But a test that never fails proves nothing. So for this post the fix was taken out again, and the first 195 browser and address tests ran against the old bug. Ten of them failed. That is good news: if the bug ever comes back, it will not come back quietly.

Then came the menu, the phone version, the dark theme, the buttons, the pictures. When this blog went online, there were 321 checks. Every change to the website has to pass them first.

![A toolbox with 321 checks in six groups: 86 for links and menu, 82 for pages and files, 80 for moving parts, 38 for screens and themes, 20 for the blog, 15 for words and resume. Without the fix 10 of the first 195 checks fail, with the fix all pass](/static/images/posts/full-toolbox.jpg)

Is that a lot for one small website? Yes. It sees the doctor more often than I do.

## "But it works on my computer"

"It works on my computer" is the oldest excuse in software. Here it is the other way round: the fix works on the real website, and a simple copy on a computer still says 404.

The reason is the receptionist. GitHub calls the receptionist when it does not find a page. A simple copy does not know that there is one, so it shows its own error page. A test there would tell me nothing useful. That is why my tests use a small imitation of GitHub, one that follows the same rule.

![Asking for the resume in three places: a simple copy on a computer answers 404, my small imitation of GitHub and the real website both show the resume](/static/images/posts/three-places.jpg)

Later the same tests ran against the real website. The links worked. One test failed anyway, and this time the website was innocent: the test was too strict about time, and the internet is slower than my computer. So I repaired the test. Tests are software too, and nobody is above suspicion.

## What you can take from this

- **Test it before you merge it.** Yes, also when it is only your own website and nobody is watching.
- **Open your own links the way a stranger would.** Copy the address, open a new window, paste it. Do it before you send your resume to anyone.
- **After you fix something, make sure you would notice if it broke again.** You do not need 321 checks. One is a good start.
- **Use your own tools at home.** If you do something well for other people, your own work deserves it too.

You can try it yourself: [open my resume directly](/resume). If you see a 404, please tell me. The receptionist and I will have a talk.
