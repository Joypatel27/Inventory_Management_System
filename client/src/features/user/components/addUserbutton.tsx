import React from 'react';
import { Plus } from 'lucide-react';

type Props = {
  onClick: () => void;
};

const AddUserButton = ({ onClick }: Props) => {
  return (
    <button
      onClick={onClick}
      className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm py-2 px-5 rounded-lg inline-flex items-center gap-2 transition-colors"
    >
      <Plus className="w-4 h-4" />
      Add Users
    </button>
  );
};

export default AddUserButton;