import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { InputHTMLAttributes } from 'react';

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  onSearch?: (value: string) => void;
}

export function SearchInput({ onSearch, onChange, ...props }: SearchInputProps) {
  return (
    <div className="relative">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
        <MagnifyingGlassIcon className="w-5 h-5" />
      </div>
      <input
        type="text"
        className="
          block w-full pl-12 pr-4 py-3 rounded-neu-full
          bg-neu-bg text-gray-700 placeholder-gray-400
          shadow-neu-pressed
          border-none outline-none
          focus:shadow-[inset_4px_4px_8px_#b8bec7,inset_-4px_-4px_8px_#ffffff,0_0_0_3px_rgba(129,140,248,0.3)]
          transition-shadow duration-200
        "
        onChange={(e) => {
          onChange?.(e);
          onSearch?.(e.target.value);
        }}
        {...props}
      />
    </div>
  );
}
