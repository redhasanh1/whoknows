import { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { Setup } from "./components/Setup";
import { AliasList } from "./components/AliasList";
import "./popup.css";
import type { AliasEntry, Msg, UserConfig } from "../lib/types";

function App() {
  const [config, setConfig] = useState<UserConfig | null>(null);
  const [entries, setEntries] = useState<AliasEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      const cfgReply = (await chrome.runtime.sendMessage({
        type: "config:get",
      } as Msg)) as { config: UserConfig | null };
      setConfig(cfgReply.config);
      const listReply = (await chrome.runtime.sendMessage({
        type: "log:list",
      } as Msg)) as { entries: AliasEntry[] };
      setEntries(listReply.entries);
      setLoading(false);
    })();
  }, []);

  async function refreshEntries() {
    const r = (await chrome.runtime.sendMessage({
      type: "log:list",
    } as Msg)) as { entries: AliasEntry[] };
    setEntries(r.entries);
  }

  async function saveConfig(next: UserConfig) {
    await chrome.runtime.sendMessage({
      type: "config:set",
      config: next,
    } as Msg);
    setConfig(next);
  }

  if (loading) {
    return (
      <div className="bg-zinc-950 text-zinc-100 px-4 py-6 text-sm text-zinc-500">
        loading…
      </div>
    );
  }

  if (!config) {
    return <Setup onSave={saveConfig} />;
  }

  return (
    <AliasList
      config={config}
      entries={entries}
      onRefresh={refreshEntries}
      onConfigChange={saveConfig}
    />
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(<App />);
