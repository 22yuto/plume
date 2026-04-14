import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";
import { useWorkspace, type FileEntry } from "../state/workspace";

export function FileTree() {
  const rootPath = useWorkspace((s) => s.rootPath);
  const setRoot = useWorkspace((s) => s.setRoot);

  const handleOpen = async () => {
    const selected = await open({ directory: true, multiple: false });
    if (typeof selected === "string") setRoot(selected);
  };

  if (!rootPath) {
    return (
      <div className="file-tree-empty">
        <button className="open-folder-btn" onClick={handleOpen}>
          フォルダを開く
        </button>
      </div>
    );
  }

  return (
    <div className="file-tree-root">
      <div className="workspace-header" title={rootPath}>
        <span className="workspace-name">{basename(rootPath)}</span>
        <button className="workspace-change" onClick={handleOpen} title="別のフォルダを開く">
          ⋯
        </button>
      </div>
      <DirectoryNode path={rootPath} depth={0} />
    </div>
  );
}

function DirectoryNode({ path, depth }: { path: string; depth: number }) {
  const children = useWorkspace((s) => s.children[path]);
  const setChildren = useWorkspace((s) => s.setChildren);

  useEffect(() => {
    if (children === undefined) {
      invoke<FileEntry[]>("list_dir", { path })
        .then((entries) => setChildren(path, entries))
        .catch((e) => console.error("list_dir failed:", e));
    }
  }, [path, children, setChildren]);

  if (children === undefined) {
    return <div className="tree-loading" style={{ paddingLeft: indent(depth) }}>...</div>;
  }

  return (
    <>
      {children.map((entry) =>
        entry.is_dir ? (
          <DirectoryEntry key={entry.path} entry={entry} depth={depth} />
        ) : (
          <FileEntryRow key={entry.path} entry={entry} depth={depth} />
        ),
      )}
    </>
  );
}

function DirectoryEntry({ entry, depth }: { entry: FileEntry; depth: number }) {
  const expanded = useWorkspace((s) => s.expanded.has(entry.path));
  const toggleExpanded = useWorkspace((s) => s.toggleExpanded);

  return (
    <>
      <div
        className="tree-row tree-dir"
        style={{ paddingLeft: indent(depth) }}
        onClick={() => toggleExpanded(entry.path)}
      >
        <span className="tree-caret">{expanded ? "▾" : "▸"}</span>
        <span className="tree-icon">📁</span>
        <span className="tree-name">{entry.name}</span>
      </div>
      {expanded && <DirectoryNode path={entry.path} depth={depth + 1} />}
    </>
  );
}

function FileEntryRow({ entry, depth }: { entry: FileEntry; depth: number }) {
  const currentFile = useWorkspace((s) => s.currentFile);
  const setCurrentFile = useWorkspace((s) => s.setCurrentFile);

  const handleClick = async () => {
    try {
      const content = await invoke<string>("read_file", { path: entry.path });
      setCurrentFile(entry.path, content);
    } catch (e) {
      console.error("read_file failed:", e);
    }
  };

  const active = currentFile === entry.path;

  return (
    <div
      className={`tree-row tree-file ${active ? "active" : ""}`}
      style={{ paddingLeft: indent(depth) }}
      onClick={handleClick}
    >
      <span className="tree-caret" />
      <span className="tree-icon">📄</span>
      <span className="tree-name">{entry.name}</span>
    </div>
  );
}

function indent(depth: number): number {
  return 8 + depth * 12;
}

function basename(path: string): string {
  const parts = path.split("/").filter(Boolean);
  return parts[parts.length - 1] || path;
}
