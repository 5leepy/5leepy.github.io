import { visit } from 'unist-util-visit';

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function remarkMermaidBlock() {
  return (tree) => {
    visit(tree, 'code', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;
      if (!node.lang || node.lang.toLowerCase() !== 'mermaid') return;

      parent.children[index] = {
        type: 'html',
        value: `<div class="mermaid-block"><pre class="mermaid">${escapeHtml(node.value)}</pre></div>`,
      };
    });
  };
}

export default remarkMermaidBlock;
