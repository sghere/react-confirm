import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Button } from "./components/button";

export type ConfirmOptions = {
  heading?: React.ReactNode;
  body?: React.ReactNode;
  message: string;
  onConfirm?: () => unknown;
  footer?: (actions: {
    onCancel?: (
      e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
    ) => void;
    onConfirm?: (
      e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
    ) => void;
  }) => React.ReactNode;
  confirmText: string;
  cancelText: string;
};

export const confirm = async ({
  heading = "Confirmation",
  body = "Are you sure you want to continue?",
  footer = undefined,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
}: ConfirmOptions): Promise<boolean> => {
  const container = document.createElement("div");
  container.className = "react-confirm-modal";
  document.body.appendChild(container);
  const root = createRoot(container);

  return new Promise<boolean>((resolve, reject) => {
    const unMountModal = () => {
      root.unmount();
      container.remove();
    };
    const Modal = () => {
      useEffect(() => {
        const handleKey = (e: KeyboardEvent) =>
          e.key === "Escape" && close(false);
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
      }, []);

      const close = (value: boolean) => {
        console.log({ value });
        value ? resolve(value) : reject(value);
        unMountModal();
      };

      const handleCancel = (
        e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
      ) => {
        e.preventDefault();
        e.stopPropagation();
        close(false);
      };

      const handleConfirm = async (
        e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
      ) => {
        e.preventDefault();
        e.stopPropagation();
        const result = onConfirm?.();
        if (result instanceof Promise) {
          result
            .then((res) => {
              close(res);
            })
            .catch((err) => {
              console.error(err);
            });
        } else close(false);
      };
      return (
        <div
          className="fixed h-full bg-black/30 w-full z-50 grid place-items-center"
          onClick={handleCancel}
        >
          <div className="modal bg-white w-[400px] rounded-lg">
            <div className="header border-b border-b-gray-400 p-3">
              {heading}
            </div>
            <div className="body p-3">{body}</div>
            {typeof footer === "function" ? (
              footer({ onCancel: handleCancel, onConfirm: handleConfirm })
            ) : (
              <div className="footer border-t flex gap-2 justify-end border-t-gray-400 p-3">
                <Button variant={"outline"} onClick={handleCancel}>
                  {cancelText}
                </Button>
                <Button variant={"outline"} onClick={handleConfirm}>
                  {confirmText}
                </Button>
              </div>
            )}
          </div>
        </div>
      );
    };
    root.render(<Modal />);
  });
};
