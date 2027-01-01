import React, { useState } from 'react';
import './codeBlock.css';

const MATLAB_KEYWORDS = new Set([
  'function',
  'end',
  'if',
  'else',
  'elseif',
  'for',
  'while',
  'return',
  'switch',
  'case',
  'otherwise',
  'persistent',
  'global',
]);

function tokenizeMatlabLine(line) {
  const commentIdx = line.indexOf('%');
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = [];
  const regex = /(\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+(?:\.\d+)?\b|[=+\-*/(),;]+)/g;
  let last = 0;
  let match;

  while ((match = regex.exec(codePart)) !== null) {
    if (match.index > last) {
      tokens.push({ type: 'plain', text: codePart.slice(last, match.index) });
    }
    const text = match[0];
    if (MATLAB_KEYWORDS.has(text)) {
      tokens.push({ type: 'keyword', text });
    } else if (/^\d/.test(text)) {
      tokens.push({ type: 'number', text });
    } else if (/^[=+\-*/(),;]+$/.test(text)) {
      tokens.push({ type: 'op', text });
    } else {
      tokens.push({ type: 'plain', text });
    }
    last = regex.lastIndex;
  }

  if (last < codePart.length) {
    tokens.push({ type: 'plain', text: codePart.slice(last) });
  }
  if (commentPart) {
    tokens.push({ type: 'comment', text: commentPart });
  }
  return tokens;
}

function tokenizeJsonLine(line) {
  const tokens = [];
  const regex = /("(?:\\.|[^"\\])*"\s*:|"(?:\\.|[^"\\])*"|-?\b\d+(?:\.\d+)?\b|\b(?:true|false|null)\b|[{}[\],:])/g;
  let last = 0;
  let match;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > last) {
      tokens.push({ type: 'plain', text: line.slice(last, match.index) });
    }
    const text = match[0];
    if (text.endsWith(':')) {
      tokens.push({ type: 'keyword', text: text.slice(0, -1) });
      tokens.push({ type: 'op', text: ':' });
    } else if (text.startsWith('"')) {
      tokens.push({ type: 'string', text });
    } else if (/^-?\d/.test(text)) {
      tokens.push({ type: 'number', text });
    } else if (/^(true|false|null)$/.test(text)) {
      tokens.push({ type: 'keyword', text });
    } else {
      tokens.push({ type: 'op', text });
    }
    last = regex.lastIndex;
  }

  if (last < line.length) {
    tokens.push({ type: 'plain', text: line.slice(last) });
  }
  return tokens;
}

const CodeSnippet = ({ code = '', language = 'matlab', title }) => {
  const [copied, setCopied] = useState(false);

  const trimmed = code.replace(/^\n+|\n+$/g, '');
  const lines = trimmed.split('\n');

  const handleCopy = () => {
    navigator.clipboard?.writeText(trimmed);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const tokenize =
    language.toLowerCase() === 'json' ? tokenizeJsonLine : tokenizeMatlabLine;

  return (
    <div className="code-block">
      <div className="code-block-header">
        <span className="code-block-meta">
          <span className="code-block-lang">{language}</span>
          {title && <span>· {title}</span>}
        </span>
        <button type="button" className="code-block-copy" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-block-pre">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="code-block-line">
              <span className="code-block-ln">{i + 1}</span>
              <span className="code-block-content">
                {line.length === 0
                  ? ' '
                  : tokenize(line).map((tok, j) =>
                      tok.type === 'plain' ? (
                        <React.Fragment key={j}>{tok.text}</React.Fragment>
                      ) : (
                        <span key={j} className={`tok-${tok.type}`}>
                          {tok.text}
                        </span>
                      )
                    )}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
};

export default CodeSnippet;
