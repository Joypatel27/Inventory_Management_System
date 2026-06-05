interface AddButtonProps {
  onClick: () => void;
}
const AddButton = ({ onClick }: AddButtonProps) => {
  return (
    <div className="flex justify-end pt-0">
      <button
        onClick={onClick}
        className="px-6 py-2 bg-[#0052cc] text-white font-medium text-[13px] rounded-lg shadow-sm hover:bg-blue-700 transition-colors"
      >
        Add
      </button>
    </div>
  );
};

export default AddButton;