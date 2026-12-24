import { visit } from 'unist-util-visit';

const PROMPT_LABELS = {
  info: 'Catatan',
  tip: 'Tips',
  warning: 'Perhatian',
  danger: 'Penting',
};

const PROMPT_TYPE_ALIAS = {
  info: 'info',
  note: 'info',
  tip: 'tip',
  warning: 'warning',
  caution: 'warning',
  danger: 'danger',
};

const CHIRPY_EXACT_RE = /^\{\:\s*\.prompt-(info|tip|warning|danger)\s*\}$/i;
const CHIRPY_TRAILING_RE = /(?:^|\r?\n|\s+)\{\:\s*\.prompt-(info|tip|warning|danger)\s*\}\s*$/i;
const GFM_ALERT_RE = /^\s*\[!(INFO|NOTE|TIP|WARNING|CAUTION|DANGER)\](?:[ \t]*\r?\n|[ \t]+|$)/i;

function extractPlainText(node) {
  if (!node) return '';
  if (typeof node.value === 'string') return node.value;
  if (Array.isArray(node.children)) {
    return node.children.map(extractPlainText).join('');
  }
  return '';
}

function normalizePromptType(rawType) {
  return PROMPT_TYPE_ALIAS[rawType.toLowerCase()] ?? 'info';
}

/**
 * Strips a trailing `{: .prompt-* }` marker that remark-parse attached as a
 * lazy continuation line inside the blockquote's last paragraph (or last list item).
 */
function stripTrailingChirpyMarker(container) {
  if (!container || !Array.isArray(container.children) || container.children.length === 0) {
    return null;
  }

  const lastIndex = container.children.length - 1;
  const lastChild = container.children[lastIndex];

  if (lastChild.type === 'paragraph') {
    const wholeText = extractPlainText(lastChild).trim();
    const exactMatch = wholeText.match(CHIRPY_EXACT_RE);
    if (exactMatch) {
      container.children.splice(lastIndex, 1);
      return normalizePromptType(exactMatch[1]);
    }

    if (Array.isArray(lastChild.children) && lastChild.children.length > 0) {
      const lastInlineIdx = lastChild.children.length - 1;
      const lastInline = lastChild.children[lastInlineIdx];
      if (lastInline.type === 'text' && typeof lastInline.value === 'string') {
        const trailingMatch = lastInline.value.match(CHIRPY_TRAILING_RE);
        if (trailingMatch) {
          lastInline.value = lastInline.value.slice(0, trailingMatch.index);
          if (lastInline.value.length === 0) {
            lastChild.children.splice(lastInlineIdx, 1);
            const prevInline = lastChild.children[lastChild.children.length - 1];
            if (prevInline && prevInline.type === 'break') {
              lastChild.children.pop();
            }
          }
          if (lastChild.children.length === 0) {
            container.children.splice(lastIndex, 1);
          }
          return normalizePromptType(trailingMatch[1]);
        }
      }
    }
    return null;
  }

  if (lastChild.type === 'list' && Array.isArray(lastChild.children) && lastChild.children.length > 0) {
    const lastListItem = lastChild.children[lastChild.children.length - 1];
    return stripTrailingChirpyMarker(lastListItem);
  }

  if (lastChild.type === 'blockquote') {
    return stripTrailingChirpyMarker(lastChild);
  }

  return null;
}

/**
 * Detects and strips GitHub-style `[!INFO|NOTE|TIP|WARNING|CAUTION|DANGER]`
 * alert markers from the beginning of a blockquote.
 */
function stripLeadingGfmAlert(blockquote) {
  if (!Array.isArray(blockquote.children) || blockquote.children.length === 0) {
    return null;
  }

  const firstChild = blockquote.children[0];
  if (firstChild.type !== 'paragraph' || !Array.isArray(firstChild.children) || firstChild.children.length === 0) {
    return null;
  }

  const firstInline = firstChild.children[0];
  if (firstInline.type !== 'text' || typeof firstInline.value !== 'string') {
    return null;
  }

  const match = firstInline.value.match(GFM_ALERT_RE);
  if (!match) {
    return null;
  }

  const promptType = normalizePromptType(match[1]);
  firstInline.value = firstInline.value.slice(match[0].length);

  if (firstInline.value.length === 0) {
    firstChild.children.shift();
    if (firstChild.children[0] && firstChild.children[0].type === 'break') {
      firstChild.children.shift();
    }
  }

  if (firstChild.children.length === 0) {
    blockquote.children.shift();
  }

  return promptType;
}

export function remarkChirpyPrompts() {
  return (tree) => {
    visit(tree, 'blockquote', (node, index, parent) => {
      if (!parent || typeof index !== 'number') return;

      let promptType = null;

      // 1. Check immediately following sibling paragraph: {: .prompt-* }
      const nextSibling = parent.children[index + 1];
      if (nextSibling && nextSibling.type === 'paragraph') {
        const siblingText = extractPlainText(nextSibling).trim();
        const siblingMatch = siblingText.match(CHIRPY_EXACT_RE);
        if (siblingMatch) {
          promptType = normalizePromptType(siblingMatch[1]);
          parent.children.splice(index + 1, 1);
        }
      }

      // 2. Check lazy continuation inside the blockquote's trailing paragraph / list item
      if (!promptType) {
        promptType = stripTrailingChirpyMarker(node);
      }

      // 3. Check GitHub-style alert [!TYPE]
      if (!promptType) {
        promptType = stripLeadingGfmAlert(node);
      }

      if (!promptType) return;

      const bodyChildren = node.children;
      const label = PROMPT_LABELS[promptType] ?? PROMPT_LABELS.info;

      node.data = {
        ...(node.data ?? {}),
        hName: 'aside',
        hProperties: {
          className: ['aether-callout', `aether-callout--${promptType}`],
        },
      };

      node.children = [
        {
          type: 'paragraph',
          data: {
            hName: 'div',
            hProperties: {
              className: ['aether-callout__label'],
            },
          },
          children: [{ type: 'text', value: label }],
        },
        {
          type: 'aetherCalloutBody',
          data: {
            hName: 'div',
            hProperties: {
              className: ['aether-callout__body'],
            },
          },
          children: bodyChildren,
        },
      ];
    });
  };
}

export default remarkChirpyPrompts;
