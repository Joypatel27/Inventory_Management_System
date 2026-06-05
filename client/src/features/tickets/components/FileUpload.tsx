import React, { useRef } from "react";

interface Props {
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
}
const FileUpload: React.FC<Props> = ({ files, setFiles }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const droppedFiles = Array.from(e.dataTransfer.files);
    setFiles((prev) => [...prev, ...droppedFiles]);
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selected]);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="mt-2">
      <p className="text-sm font-medium text-gray-700 mb-2">Attachments</p>
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`border-2 border-dashed border-gray-300 rounded-lg flex flex-col justify-center cursor-pointer hover:bg-gray-50 transition overflow-hidden relative ${
          files.length > 0
            ? "p-3 min-h-[80px]"
            : "h-[80px] items-center text-center"
        }`}
      >
        {files.length === 0 ? (
          <>
            <div className="mb-1">
              <img
                src="https://cdn-icons-png.flaticon.com/512/724/724933.png"
                alt="upload"
                className="w-5 h-5 opacity-60"
              />
            </div>
            <p className="text-sm font-medium text-gray-800">
              Click to upload or drag and drop
            </p>
            <p className="text-xs text-gray-500 mt-1">
              You can upload up to 5 files (max. 10MB)
            </p>
          </>
        ) : (
          <div className="w-full">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {files.map((file, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 border bg-white rounded-md px-2 py-1.5 text-xs shadow-sm"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-8 h-8 rounded shrink-0 overflow-hidden bg-gray-100 flex items-center justify-center">
                    {file.type.startsWith("image/") ? (
                      <img
                        src={URL.createObjectURL(file)}
                        className="w-full h-full object-cover"
                        alt={file.name}
                      />
                    ) : (
                      <span className="text-gray-400 font-bold uppercase text-[10px]">
                        {file.name.split(".").pop()?.slice(0, 3)}
                      </span>
                    )}
                  </div>
                  <span className="truncate flex-1">{file.name}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setFiles((prev) => prev.filter((_, i) => i !== index));
                    }}
                    className="text-red-500 hover:text-red-700 w-5 h-5 flex items-center justify-center ml-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-center text-gray-500 mt-3 font-medium">
              Click anywhere in this area to add more files
            </p>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </div>
  );
};

export default FileUpload;
