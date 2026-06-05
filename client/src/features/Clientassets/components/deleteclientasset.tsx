import deleteImg from "../../../assets/deleteicon.jpg";
import Button from "../../../components/ui/Button";

interface DeleteAssetCardProps {
  asset: any;
  onDelete: () => void;
  onCancel: () => void;
}

const DeleteAssetCard = ({
  asset,
  onDelete,
  onCancel,
}: DeleteAssetCardProps) => {
  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#424242]/40">
        <div className="bg-white rounded-xl shadow-2xl w-[650px] overflow-hidden flex flex-col items-center pt-8">
          <div className="w-[150px] h-[150px] flex items-center justify-center">
            <img src={deleteImg} className="w-full h-full object-contain" />
          </div>

          <h2 className="text-[22px] font-bold text-[#111827] mb-0">
            Delete Asset?
          </h2>
          <p className="text-[15px] text-[#6b7280] text-center px-6 leading-relaxed">
            Are you sure you want to delete this inventory entry?
            <br />
            This change will be applied to your profile.
          </p>

          <div className="w-full border-t border-gray-200 mt-6 pt-4 pb-4 px-6 flex justify-end gap-3 bg-white">
            <Button
              onclick={onCancel}
              variant="outline"
              className="px-6 py-2 rounded-lg border border-[#3b82f6] text-[#3b82f6] font-medium hover:bg-blue-50 transition-colors"
              text="Cancel"
            />

            <Button
              onclick={onDelete}
              className="px-6 py-2 rounded-lg bg-[#3b82f6] text-white font-medium hover:bg-[#2563eb] transition-colors"
              text="Delete"
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default DeleteAssetCard;
