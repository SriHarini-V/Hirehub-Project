import { useRef, useState } from 'react'

const TOOLS = [
  { command: 'bold', label: 'Bold', text: 'B' },
  { command: 'italic', label: 'Italic', text: 'I' },
  { command: 'underline', label: 'Underline', text: 'U' },
  { command: 'insertUnorderedList', label: 'Bulleted list', text: '• List' },
  { command: 'insertOrderedList', label: 'Numbered list', text: '1. List' },
]

export default function RichTextEditor({ value = '', onChange }) {
  const box = useRef(null)
  const [active, setActive] = useState({})

  function format(command) {
    const editor = box.current
    if (!editor) return
    editor.focus()
    document.execCommand(command, false, null)
    onChange?.(editor.innerHTML)
    setActive(Object.fromEntries(TOOLS.map(tool => [tool.command, document.queryCommandState(tool.command)])))
  }

  return <div className="editor">
    <div className="editor-tools" role="toolbar" aria-label="Description formatting">
      {TOOLS.map(tool => <button
        key={tool.command}
        type="button"
        aria-label={tool.label}
        aria-pressed={Boolean(active[tool.command])}
        className={active[tool.command] ? 'editor-tool-active' : ''}
        onMouseDown={event => event.preventDefault()}
        onClick={() => format(tool.command)}
      >{tool.text}</button>)}
    </div>
    <div
      ref={box}
      className="editor-box rich-text"
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      aria-multiline="true"
      aria-label="Job description"
      onInput={event => onChange?.(event.currentTarget.innerHTML)}
      onKeyUp={() => setActive(Object.fromEntries(TOOLS.map(tool => [tool.command, document.queryCommandState(tool.command)])))}
      onMouseUp={() => setActive(Object.fromEntries(TOOLS.map(tool => [tool.command, document.queryCommandState(tool.command)])))}
    />
  </div>
}
