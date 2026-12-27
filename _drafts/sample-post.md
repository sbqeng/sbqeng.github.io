---
title: Sample post
date: 2099-12-31
icon: users
description: A page that shows how every kind of text looks. It is a draft, so it is never published.
---

This is a normal paragraph. You can make text **bold** or *italic*, and add [a link](https://sbqeng.github.io/).

## A heading

A list:

- First point
- Second point
- Third point

> A quote, for something worth remembering.

## Code

Use `code` inside a sentence, or a block of its own:

```python
def test_home_page_answers(client):
    response = client.get("/")
    assert response.status_code == 200, f"London is a capital of {response.status_code}"
```

## A table

| Test type | Speed |
| --- | --- |
| Unit | Fast |
| Browser | Slower |

## A picture

![Profile picture](/static/images/sviatoslav.png)
