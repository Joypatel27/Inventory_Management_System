import { useState } from "react";
import { X } from "lucide-react";
import DatePicker from "../../../components/ui/DatePicker";
import Button from "../../../components/ui/Button";
import InputFeild from "../../../components/ui/InputFeild";

export interface Asset {
  name: string;
  date: string;
  serial?: string;
  type: "device" | "bag";
}

interface Props {
  onClose: () => void;
  onSubmit: (data: Asset) => void;
  initialData?: Asset | null;
  mode: "add" | "edit";
}

const AssetFormModal = ({ onClose, onSubmit, initialData, mode }: Props) => {
  const [name, setName] = useState<string>(initialData?.name || "");
  const [date, setDate] = useState<string>(initialData?.date || "");
  const [serial, setSerial] = useState<string>(initialData?.serial || "");
  const handleSubmit = () => {
    if (!name || !date) return;

    onSubmit({
      name,
      date,
      serial,
      type: initialData?.type || "device",
    });
  };

  return (
    <div className="w-full max-w-[640px] bg-white rounded-xl shadow-lg font-sans">
      <div className="px-6 py-4 border-b border-gray-100">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-[18px] font-semibold text-gray-900">
            {mode === "edit" ? "Edit Asset Details" : "Add assets"}
          </h2>

          <Button onclick={onClose}>
            <X size={20} />
          </Button>
        </div>

        <p className="text-[14px] text-gray-500">
          {mode === "edit"
            ? "Update your asset details below."
            : "Add your assets details below."}
        </p>
      </div>

      <div className="px-6 py-5 flex flex-col gap-5">
        <div className="grid grid-cols-2 gap-5">
          <InputFeild
            label="Item Name"
            type="text"
            placeholder="eg: Logitech"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <DatePicker
            label="Assigned date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
        <InputFeild
          label="Serial Number"
          type="text"
          placeholder="SN12345"
          value={serial}
          onChange={(e) => setSerial(e.target.value)}
        />
      </div>
      <div className="px-6 py-4 border-t flex justify-end gap-3">
        <Button
          onclick={onClose}
          variant="outline"
          className="px-6 py-2 border border-blue-600 text-blue-600 rounded-lg text-sm"
          text="Cancel"
        />

        <Button
          onclick={handleSubmit}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm"
          text={mode === "edit" ? "Save" : "Add"}
        />
      </div>
    </div>
  );
};

export default AssetFormModal;
