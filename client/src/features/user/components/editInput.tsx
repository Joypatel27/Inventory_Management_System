interface EditInputProps {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
}
const EditInput = ({
  label,
  name,
  value,
  onChange,
  type = "text",
}: EditInputProps) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[13px] font-semibold text-gray-700">
        {label}
        <span className="text-red-500">*</span>
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border border-gray-200 rounded-lg text-gray-700 text-[14px] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      />
    </div>
  );
};

export default EditInput;
