import React, { useEffect } from "react";
import { Toast } from "flowbite-react";
import { HiCheck, HiExclamation, HiInformationCircle } from "react-icons/hi";

export interface ToastProps {
  message: string;
  type?: "success" | "error" | "info" | "warning";
  duration?: number;
  onClose?: () => void;
}

interface ToastItemProps extends ToastProps {
  id: string;
}

// Global toast queue
let toastQueue: ToastItemProps[] = [];
let toastListeners: ((toasts: ToastItemProps[]) => void)[] = [];

export const showToast = (props: ToastProps) => {
  const id = Date.now().toString();
  const newToast: ToastItemProps = {
    id,
    message: props.message,
    type: props.type || "success",
    duration: props.duration || 3000,
    onClose: props.onClose,
  };

  toastQueue.push(newToast);
  notifyListeners();

  // Auto-remove after duration
  setTimeout(() => {
    removeToast(id);
  }, newToast.duration);

  return id;
};

const removeToast = (id: string) => {
  toastQueue = toastQueue.filter((t) => t.id !== id);
  notifyListeners();
};

const notifyListeners = () => {
  toastListeners.forEach((listener) => listener([...toastQueue]));
};

const subscribeToToasts = (listener: (toasts: ToastItemProps[]) => void) => {
  toastListeners.push(listener);
  return () => {
    toastListeners = toastListeners.filter((l) => l !== listener);
  };
};

// Toast Container Component (add at root of your app)
export const ToastContainer: React.FC = () => {
  const [toasts, setToasts] = React.useState<ToastItemProps[]>([]);

  React.useEffect(() => {
    return subscribeToToasts(setToasts);
  }, []);

  return (
    <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} />
      ))}
    </div>
  );
};

// Individual Toast Item Component
const ToastItem: React.FC<ToastItemProps> = ({
  id,
  message,
  type = "success",
  onClose,
}) => {
  const getIcon = () => {
    switch (type) {
      case "success":
        return <HiCheck className="h-5 w-5" />;
      case "error":
        return <HiExclamation className="h-5 w-5" />;
      case "warning":
        return <HiExclamation className="h-5 w-5" />;
      case "info":
        return <HiInformationCircle className="h-5 w-5" />;
      default:
        return <HiCheck className="h-5 w-5" />;
    }
  };

  const getColorClasses = () => {
    switch (type) {
      case "success":
        return "bg-green-50 text-green-600 border-green-200";
      case "error":
        return "bg-red-50 text-red-800 border-red-200";
      case "warning":
        return "bg-yellow-50 text-yellow-800 border-yellow-200";
      case "info":
        return "bg-blue-50 text-blue-800 border-blue-200";
      default:
        return "bg-green-50 text-green-600 border-green-200";
    }
  };

  const getIconColorClasses = () => {
    switch (type) {
      case "success":
        return "text-green-500";
      case "error":
        return "text-red-500";
      case "warning":
        return "text-yellow-500";
      case "info":
        return "text-blue-500";
      default:
        return "text-green-500";
    }
  };

  return (
    <Toast className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${getColorClasses()}`}>
      <div className={getIconColorClasses()}>{getIcon()}</div>
      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
      </div>
    </Toast>
  );
};
