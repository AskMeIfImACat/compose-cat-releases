<p align="center">
  <img src="docs/assets/cat/cat-happy.svg" alt="ComposeCat's orange cat, looking happy" width="160">
</p>

<h1 align="center">ComposeCat</h1>

<p align="center">
  Type the characters your keyboard doesn't have, on Windows and macOS.<br>
  <a href="https://askmeifimacat.github.io/compose-cat-releases/"><b>Try it in your browser</b></a> ·
  <a href="https://github.com/AskMeIfImACat/compose-cat-releases/releases"><b>Download</b></a>
</p>

Tap one key, the Compose key, then two or three that look like what you want. While you type, a small cat peeks out at
the edge of the screen and shows the keys so far, then the result.

| Type | To get | | Type | To get |
|---|---|---|---|---|
| `' e` | `é` | | `= e` | `€` |
| `~ n` | `ñ` | | `- >` | `→` |
| `, c` | `ç` | | `1 2` | `½` |
| `- - -` | `—` | | `: )` | `🙂` |

There are 78 sequences to start with, and you can add your own.

## Installing

Pick your file in the [releases](https://github.com/AskMeIfImACat/compose-cat-releases/releases).

### On Windows

1. Download the `win-x64` zip, or `win-arm64` for a PC with an ARM processor.
2. Unzip it into a folder you'll keep, as your settings are saved there too.
3. Open `ComposeCat.exe`. Windows may say it protected your PC, as ComposeCat isn't signed for Windows yet: choose
   **More info**, then **Run anyway**.

No window opens: look for the cat in the notification area, maybe behind the arrow.

### On a Mac

ComposeCat needs macOS 12 or later.

1. Download the `osx-arm64` disk image for Apple silicon (M1 and later), or `osx-x64` for an Intel processor.
2. Open it, drag ComposeCat onto Applications, then open it from there.
3. Allow it under **Accessibility** when macOS asks, so it can see the keys you compose with, then open it again.

Look for the cat in the menu bar.

## Using it

Click where you want to type, tap **Right Ctrl** on Windows or **Right Command** on a Mac, then type `'` and `e`. You
get `é`. `Esc` cancels, and `Backspace` removes the last key.

Click the cat on a Mac, or right-click it on Windows, for its menu:

- **Compose key** picks another key. The usual one still does its job when you hold it with other keys.
- **Show the cat** turns the peeking cat on or off.
- **Start with Windows**, or **Open at Login** on a Mac, opens ComposeCat for you.

### Your own sequences

Put them in a file named `.XCompose` in your home folder (`%USERPROFILE%\.XCompose` on Windows, `~/.XCompose` on a Mac),
one per line, then restart ComposeCat. It's the format Linux uses:

```
<Multi_key> <c> <a> <t> : "🐈"
```

## Privacy

What you type stays on your computer. ComposeCat only goes online to ask GitHub, when it starts and then about once a
day, whether there's a newer version. It sends its own version number and nothing about you, though GitHub sees your IP
address, as any website does.

To turn that off, change the `appsettings.json` file, then restart ComposeCat:

- **On Windows**, it's next to `ComposeCat.exe`. Change `"CheckForUpdates": true` to `"CheckForUpdates": false`.
- **On a Mac**, it's in `~/Library/Application Support/ComposeCat`. Add `"CheckForUpdates": false` to it, or create it
  with this if it isn't there yet:

  ```json
  {
    "CheckForUpdates": false
  }
  ```

## Something wrong, or an idea?

[Open an issue](https://github.com/AskMeIfImACat/compose-cat-releases/issues). Say which version you have, which the menu
shows first, and whether you're on Windows or a Mac. Issues are public, so leave out anything private.

This repository holds ComposeCat's downloads and website, not its source code.
