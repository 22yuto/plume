import { FileTree } from "./FileTree";

export function Sidebar() {
  return (
    <>
      <div className="sidebar-header">Explorer</div>
      <div className="file-tree">
        <FileTree />
      </div>
    </>
  );
}
