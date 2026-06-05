interface UpdateButtonProps {
  onClick: () => void;
}
const UpdateButton = ({ onClick }: UpdateButtonProps) => {
  return (
    <div className="flex justify-end pt-0">
      <button
        onClick={onClick}
        className="px-6 py-2 bg-[#0052cc] text-white font-medium text-[13px] rounded-lg shadow-sm hover:bg-blue-700 transition-colors"
      >
        Update
      </button>
    </div>
  );
};

export default UpdateButton;