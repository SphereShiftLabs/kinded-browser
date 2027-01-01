<div align="center">
  <img src="assets/Kinded-Image-2.png" alt="Kinded shield logo" width="104" />
  <h1>Kinded</h1>
  <p><strong>The internet, kinder.</strong><br />One phrase at a time, by all of us.</p>
  <p>
    <a href="https://github.com/SphereShiftLabs/kinded-browser/releases/download/v0.6.17/Kinded-Setup.exe"><strong>Download Kinded for Windows</strong></a>
    &nbsp;·&nbsp;
    <a href="https://github.com/SphereShiftLabs/kinded-browser/releases/tag/v0.6.17">Release notes</a>
    &nbsp;·&nbsp;
    <a href="https://sphereshiftlabs.com/kinded/pro/">Kinded Pro</a>
  </p>
  <p><sub>Version 0.6.17 · Beta · Windows 10/11, 64-bit</sub></p>
</div>

Kinded is a free, Chromium-based browser from SphereShift Labs. We’re building it so you can choose how you read the web, take a moment before you reply, and make the next person’s experience a little kinder.

![Kinded’s welcome screen with Earth at night surrounded by shortcuts to Clean Up, Pulse and SphereShift Labs](assets/kinded-welcome.png)

*The welcome screen in 0.6.16. The Windows download above is 0.6.17.*

## Why we’re building Kinded

You ask when the last bus leaves. Someone replies, “It leaves at ten, you idiot.”

You needed the time. Imagine reading **“It leaves at ten.”** You get your answer and catch your bus. The person who wrote the reply still owns their words. You can look at the original whenever you want.

A website doesn’t have to change its rules for you to have that choice. And if you find a kinder way to say something, your suggestion can help people you’ll never meet, even on pages written years ago.

[Walk through the idea and try a sample phrase](https://sphereshiftlabs.com/kinded/)

## How one suggestion reaches another reader

1. **Find a phrase.** Highlight the words on a page, right-click and choose **Make this kinder for everyone (Kinded)**.
2. **Choose your wording.** Edit the suggestion or write your own. You decide what to submit for review.
3. **Keep the point.** Our review standard asks five questions. Does it mean the same thing? Is it at least as kind? Does it avoid putting anyone down? Is it easy to follow? Would someone actually say it?
4. **Help the next reader.** Approved suggestions can join the shared phrase list. Kinded matches phrases on each reader’s device and changes how the words appear on their screen. The original post stays on the website.
5. **Catch mistakes.** Use **Tap to peek** to check the original, report a poor replacement or pause Kinded altogether.

Disagreement matters. “You’re mistaken” still challenges an idea. And replacing “hate” with “dislike” in “hate crimes” would change the meaning entirely. Phrase matching can miss context, so check the original before quoting or sharing.

## A tour of the Windows beta

Open the **Lightbar** from the welcome screen or press **Alt+Shift+L**.

| When you want to… | Try this |
| --- | --- |
| Read at your own pace | Use **Reader view** for a simpler page, **Quiet mode** for fewer distractions or **Doomscroll brake** for a reminder to pause. |
| Think through a reply | **Say it kinder** helps you try another way to phrase a draft. **Cool-off send** gives you time to reconsider before posting on supported sites. |
| Find other Kinded users in a discussion | **Kinded-only** shows marked comments where Kinded recognizes the thread. Choose **Show everyone** to bring the full conversation back. |
| See what changed | **Kinded Clean Up** shows phrases softened, weekly activity and the sites where changes happened. Keep a task list and suggest replacements from the same dashboard. |
| Pick up where you left off | Organize tabs into **Workspaces**, revisit tabs with **Where was I?** or put idle tabs to sleep. |
| Control what loads | Open **Shield** to adjust ad and tracker blocking, scam warnings, content categories and site exceptions. |

### What a Kinded mark means

A mark lets other readers find a comment from someone using Kinded. It doesn’t certify that the comment is kind, accurate or endorsed by SphereShift Labs. Marking requires an adult account. You can skip an individual comment with **Don’t mark this one**. If the optional “— Kinded User” line appears in your draft, it will be visible to others when you post. You can remove it before posting.

Comment layouts vary and websites change. When Kinded can’t identify a supported discussion, it leaves the thread alone.

## Where we’re headed

We want people who care about the tone of a conversation to be able to find each other across the web. **Kinded Pulse** is our starting point for discovering public activity. **My Kinded** is where you can check your own account. The welcome screen also connects you to the Lights demo, the Maxintelligent Humans Laboratory and other SphereShift Labs projects.

Our next goals are to improve phrase accuracy, support more discussion layouts and bring Kinded to more devices. We’re also exploring shared spaces around individual pages. Public chats, messages, public page sharing and regional activity are closed during this beta. We want safeguards for those features in place before opening them up.

## Help build the shared list

You can contribute without writing code. Suggest a better phrase, flag a change that lost the point or tell us where Kinded missed a discussion. A useful report includes the smallest example that shows what went wrong, with personal details removed.

**Safety tools stay free.** Contributions can earn badges and unlock Pro features. The **Builder** badge rewards 100 accepted replacements that stay live. You can also support development through [Kinded Pro and the founder program](https://sphereshiftlabs.com/kinded/pro/).

## Install on Windows

1. Download [Kinded-Setup.exe](https://github.com/SphereShiftLabs/kinded-browser/releases/download/v0.6.17/Kinded-Setup.exe) from the official 0.6.17 release.
2. Open the installer and follow the setup prompts. Kinded installs for your Windows user and does not require administrator access.
3. Launch **Kinded** from the Start menu. The welcome experience will guide you through the first visit.

If you use 0.6.16 or earlier, install 0.6.17 manually once to switch to the new update feed.

The setup file is about 179 MB. Its SHA-256 digest appears below.

```text
d762ea62860c0beb2fe5bd3c5ce0a1830ae06dfcd8a14bbe81bb4d07afbd5e87
```

Run this in PowerShell and compare the result with the digest above.

```powershell
Get-FileHash .\Kinded-Setup.exe -Algorithm SHA256
```

The current beta installer is **not Authenticode-signed**, so Windows SmartScreen may show a warning. The release includes a signed Kinded update notice. Installing an update remains a manual choice.

## Remove Kinded

Open **Settings → Apps → Installed apps → Kinded → Uninstall** (or use **Programs and Features** in Control Panel). The normal uninstall removes the app and its shortcuts while keeping your Kinded browsing profile, bookmarks, history, and settings.

## Privacy and safety

Kinded matches phrases locally. Your browser profile, Clean Up activity and task list stay on your device. Submitting a phrase, requesting writing help and using community features can send data to online services. Leave private information out of drafts and suggestions you submit.

Kinded is beta software. Comment detection, site compatibility, and filtering can vary. Family and child controls have not been qualified for production use; Kinded is not presented as certified child-safety software.

## Source and project notes

This repository contains Kinded's browser core, Windows launcher and installer source, assets, and qualification checks. Read these project notes for implementation and release details.

- [Windows 0.6.17 release and build notes](WINDOWS-RELEASE.md)
- [Protection behavior and data provenance](SHIELD-PROTECTION.md)
- [Asset credits and licenses](ASSET-PROVENANCE.md)
- [Stable runtime qualification](STABLE-QUALIFICATION.md)

The Kinded project code is licensed under the [MIT License](LICENSE). Bundled third-party components and data keep their own license terms. See the provenance notes and the license files alongside those components.

## Get help

For a bug report, include your Kinded version, Windows version, the page or feature involved, and what you expected to happen. Please do not post passwords, private browsing data, or account tokens. [Open an issue](https://github.com/SphereShiftLabs/kinded-browser/issues/new) or contact SphereShift Labs through [sphereshiftlabs.com](https://sphereshiftlabs.com/).
