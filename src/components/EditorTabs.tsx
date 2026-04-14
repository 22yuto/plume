export function EditorTabs() {
  return (
    <div className="editor-tabs">
      <div className="tab active">
        <span className="tab-icon">📄</span>
        <span className="tab-name">sample.tsx</span>
        <span className="tab-close">×</span>
      </div>
      <div className="tab-plus" title="新規タブ（Phase 2 で実装）">+</div>
    </div>
  );
}
