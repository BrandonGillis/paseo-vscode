# VS Code for Paseo

Run VS Code in a [Paseo](https://paseo.sh) tab, on your workspace folder. Extensions, the terminal and the debugger work as usual.

Built on [code-server](https://github.com/coder/code-server), with extensions from [Open VSX](https://open-vsx.org). Not affiliated with Microsoft or Coder.

![VS Code in a Paseo tab](docs/store/cover.webp)

## Features

- Open VS Code from the Command Center or from Paseo's tabs.
- Open files from Paseo's file explorer in VS Code.
- A theme and font matching Paseo.
- Dev containers support.
- Multi-root workspaces through a `.code-workspace` file.

![The same VS Code window in Paseo's Light, Dark, Midnight and Claude themes](docs/store/themes.webp)

## Requirements

- Paseo 0.21.5 or later, on desktop or web. Opening VS Code on a remote host (below) needs the Paseo desktop app 0.18 or later.
- A Linux or macOS daemon host. On the same machine as the Paseo app, or a remote host in the Paseo desktop app 0.18 or later, it works as is; for the web app, and the desktop app before 0.18, on another machine, see [Remote access](docs/remote-access.md).
- Docker, for dev containers.

## Install

```bash
paseo plugin add git:BrandonGillis/paseo-vscode
```

On first launch, the plugin asks before downloading code-server (about 220 MB).

## Extensions

Install extensions from VS Code, or list them in **Settings → Plugins → VS Code** to have them installed automatically. A few Microsoft-only extensions, like Pylance, are not on Open VSX.

## Dev containers

If the workspace has a `devcontainer.json`, the plugin asks once whether to open it in the container or locally. Use VS Code's remote indicator (bottom left) or the command palette to switch or rebuild later.

## Remote access

VS Code is served on `http://127.0.0.1` of the daemon host. When the Paseo app runs on another machine (a remote host over SSH, a relay...), the VS Code tab cannot show it inline, so it opens VS Code in a Paseo browser tab: the desktop app routes a remote host's loopback addresses through the host connection. Keep the VS Code tab open beside it; VS Code stops shortly after the last VS Code tab closes. After VS Code restarts with a new address (a dev container switch, a rebuild), come back to the VS Code tab: it opens the new window's browser tab.

The Paseo web app, and the desktop app before 0.18, have no browser tabs. To use VS Code there with a remote daemon, put a TLS reverse proxy in front of it and set **Settings → Plugins → VS Code → Remote access**: listen address, fixed port and public URL. See [docs/remote-access.md](docs/remote-access.md) for the settings, an nginx example, dev containers and security notes.

## Data

Everything is stored in `~/.paseo/plugin-data/paseo-vscode`. Delete this folder to reset.

## License

[MIT](LICENSE)
