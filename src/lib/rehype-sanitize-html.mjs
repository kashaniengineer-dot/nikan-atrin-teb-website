export default function rehypeSanitizeHtml() {
  const dangerous = new Set(["script", "style", "iframe", "object", "embed", "link", "meta"]);
  function walk(node) {
    if (!node || !Array.isArray(node.children)) return;
    node.children = node.children.filter((child) => {
      if (!child) return false;
      if (child.type === "raw") return false;
      if (child.type === "element" && dangerous.has(String(child.tagName).toLowerCase())) return false;
      return true;
    });
    for (const child of node.children) {
      if (child && child.properties) {
        for (const key of Object.keys(child.properties)) {
          if (/^on/i.test(key)) delete child.properties[key];
        }
      }
      walk(child);
    }
  }
  return (tree) => walk(tree);
}
