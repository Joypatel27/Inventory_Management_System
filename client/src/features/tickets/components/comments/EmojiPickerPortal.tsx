import React from "react";
import { createPortal } from "react-dom";
import EmojiPicker from "emoji-picker-react";

interface EmojiPickerPortalProps {
  isOpen: boolean;
  rect?: DOMRect;
  onEmojiClick: (emoji: string) => void;
  onClose: () => void;
}

const EmojiPickerPortal: React.FC<EmojiPickerPortalProps> = ({
  isOpen,
  rect,
  onEmojiClick,
  onClose,
}) => {
  if (!isOpen || !rect) return null;

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[100]"
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div
        className="fixed z-[101] bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
        style={{
          height: "350px",
          width: "320px",
          left: Math.min(rect.left, window.innerWidth - 340) + "px",
          top:
            rect.bottom + 420 > window.innerHeight
              ? Math.max(10, rect.top - 370) + "px"
              : rect.bottom + 8 + "px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-evenly items-center bg-gray-50 border-b border-gray-100 p-3 shrink-0">
          {["👍", "👏", "🔥", "❤️", "😲", "🤔"].map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                onEmojiClick(emoji);
                onClose();
              }}
              className="hover:scale-125 transition-transform text-2xl hover:bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center"
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="flex-1 overflow-hidden">
          <EmojiPicker
            onEmojiClick={(e) => {
              onEmojiClick(e.emoji);
              onClose();
            }}
            width="100%"
            height={350}
            searchDisabled={false}
            skinTonesDisabled
            previewConfig={{ showPreview: false }}
          />
        </div>
      </div>
    </>,
    document.body,
  );
};

export default EmojiPickerPortal;
