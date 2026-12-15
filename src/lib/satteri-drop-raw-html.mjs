// Sätteri (the default Markdown processor in Astro 7) passes raw HTML through
// as opaque raw nodes. Published article bodies must not contain scripts or
// event attributes, so this HAST plugin removes every raw HTML node.
export default function dropRawHtml() {
  return {
    name: "nikan-drop-raw-html",
    raw(node, ctx) {
      ctx.removeNode(node);
    },
  };
}
