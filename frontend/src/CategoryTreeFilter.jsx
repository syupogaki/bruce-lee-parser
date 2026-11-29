import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, XCircle } from 'lucide-react';

export default function CategoryTreeFilter({ categories, excluded, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [expanded, setExpanded] = useState({});
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleL1 = (name) => {
    if (excluded.includes(name)) onChange(excluded.filter(c => c !== name));
    else onChange([...excluded, name]);
  };

  const toggleL2 = (l1Name, l2Name) => {
    const key = `${l1Name}/${l2Name}`;
    if (excluded.includes(key)) onChange(excluded.filter(c => c !== key));
    else onChange([...excluded, key]);
  };

  const toggleExpand = (name) => {
    setExpanded(prev => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-sm w-full transition-colors ${
          excluded.length > 0
            ? 'bg-red-900/20 border-red-500 text-red-400'
            : 'bg-[#0a0908] border-[#333] text-gray-300 hover:bg-[#1a1a1a]'
        }`}
      >
        <span>Категории {excluded.length > 0 && `(искл: ${excluded.length})`}</span>
        <ChevronDown size={14} className={isOpen ? 'rotate-180' : ''} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 w-72 max-h-96 overflow-y-auto bg-[#141414] border border-[#333] rounded-xl p-2 shadow-2xl z-50">
          {categories.map(l1 => (
            <div key={l1.name} className="mb-1">
              <div className="flex items-center gap-1">
                {l1.children?.length > 0 ? (
                  <button
                    onClick={() => toggleExpand(l1.name)}
                    className="p-1 text-gray-500 hover:text-white"
                  >
                    {expanded[l1.name] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  </button>
                ) : (
                  <div className="w-6" />
                )}
                <label className="flex items-center gap-2 flex-1 cursor-pointer py-1 text-sm text-gray-300 hover:text-white">
                  <input
                    type="checkbox"
                    checked={!excluded.includes(l1.name)}
                    onChange={() => toggleL1(l1.name)}
                    className="accent-blue-500 rounded bg-[#0a0908] border-[#333]"
                  />
                  {l1.label}
                </label>
              </div>
              {expanded[l1.name] && l1.children?.length > 0 && (
                <div className="ml-6 mt-1 space-y-1 border-l border-[#333] pl-2">
                  {l1.children.map(l2 => (
                    <label
                      key={l2.name}
                      className="flex items-center gap-2 cursor-pointer py-1 text-xs text-gray-400 hover:text-gray-200"
                    >
                      <input
                        type="checkbox"
                        checked={!excluded.includes(`${l1.name}/${l2.name}`)}
                        onChange={() => toggleL2(l1.name, l2.name)}
                        className="accent-blue-500 rounded bg-[#0a0908] border-[#333]"
                      />
                      {l2.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
