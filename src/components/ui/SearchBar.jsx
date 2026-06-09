import { useState } from 'react';

export default function SearchBar({
  placeholder = 'Search...',
  tags = [],
  onAddTag,
  onRemoveTag,
  onChange,
  onClear,
  value = '',
  id = 'search-input',
}) {
  const [input, setInput] = useState('');

  function handleChange(e) {
    setInput(e.target.value);
    onChange?.(e.target.value);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && input.trim()) {
      onAddTag?.(input.trim());
      setInput('');
    }

    if (e.key === 'Backspace' && !input && tags.length) {
      onRemoveTag?.(tags[tags.length - 1].id);
    }
  }

  return (
    <div
      className="flex flex-wrap gap-2 items-center bg-white border border-slate-200 rounded-2xl px-4 py-2.5 min-h-[52px] cursor-text"
      onClick={() => document.getElementById(id)?.focus()}
    >
      {/* Tags */}
      {tags.map(tag => (
        <span
          key={tag.id}
          className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800"
        >
          <span className="opacity-60 text-[10px]">{tag.type}</span>
          {tag.raw}
          <button
            onClick={() => onRemoveTag(tag.id)}
            className="opacity-50 hover:opacity-100 ml-1"
          >
            ✕
          </button>
        </span>
      ))}

      {/* Input */}
      <input
        id={id}
        type="text"
        placeholder={tags.length ? '' : placeholder}
        className="flex-1 min-w-[180px] border-none outline-none bg-transparent text-sm py-1"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
      />

      {/* Clear */}
      {tags.length > 0 && (
        <button
          onClick={onClear}
          className="text-slate-400 text-xs hover:text-slate-600"
        >
          clear all
        </button>
      )}
    </div>
  );
}