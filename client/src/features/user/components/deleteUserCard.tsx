import deleteImg from "../../../assets/deleteicon.jpg";

interface DeleteUserCardProps {
  onDelete: () => void;
  onCancel: () => void;
}
const DeleteUserCard = ({ onDelete, onCancel }: DeleteUserCardProps) => {
  return (
    <>
      {/* Modal */}
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#424242]/80">
        <div className="bg-white rounded-xl shadow-2xl w-[650px] overflow-hidden flex flex-col items-center pt-8">
          {/* IMAGE PLACEHOLDER */}
          <div className="w-[150px] h-[150px] flex items-center justify-center">
            <img src={deleteImg} className="w-full h-full object-contain" />
          </div>

          <h2 className="text-[22px] font-bold text-[#111827] mb-0">
            Delete User?
          </h2>

          <p className="text-[15px] text-[#6b7280] text-center px-6 leading-relaxed">
            Are you sure you want to delete this user?
            <br />
            This change will be applied to your profile.
          </p>

          <div className="w-full border-t border-gray-200 mt-6 pt-4 pb-4 px-6 flex justify-end gap-3 bg-white">
            <button
              onClick={onCancel}
              className="px-6 py-2 rounded-lg border border-[#3b82f6] text-[#3b82f6] font-medium hover:bg-blue-50 transition-colors"
            >
              Cancel
            </button>

            <button
              onClick={onDelete}
              className="px-6 py-2 rounded-lg bg-[#3b82f6] text-white font-medium hover:bg-[#2563eb] transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Toast */}
      {/* <div
        className={`fixed top-8 right-8 z-[110] transition-all duration-400 ease-out ${
          showToast ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-10 pointer-events-none'
        }`}
      >
        <div className="bg-white border border-green-500 text-green-600 px-5 py-3 rounded text-sm shadow-md flex items-center gap-2 font-medium">
          User deleted successfully.
        </div>
      </div> */}
    </>
  );
};

export default DeleteUserCard;
