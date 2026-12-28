import type { PluginWorkspacePanelProps } from "@getpaseo/plugin/client";

/**
 * Opens a URL in a Paseo browser tab of the workspace, or undefined where Paseo has none
 * (the web app, Paseo before 0.18). Those tabs reach a remote daemon host's loopback
 * addresses through the host connection (see reach.ts).
 */
export function browserOpener(navigation: PluginWorkspacePanelProps["navigation"], workspaceId: string): ((url: string) => void) | undefined {
  const open = (navigation as { openBrowser?: (input: { url: string; workspaceId: string }) => void } | undefined)?.openBrowser;
  if (!open) return undefined;
  return (url) => {
    try {
      open({ url, workspaceId });
    } catch (error) {
      console.warn(`[paseo-vscode] Could not open a browser tab: ${String(error)}`);
    }
  };
}
