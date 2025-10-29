import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Button, cn } from "./components/button";

export type ConfirmOptions = {
  heading?: React.ReactNode;
  body?: React.ReactNode;
  onConfirm?: () => unknown;
  footer?: (actions: {
    onCancel?: (
      e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
    ) => void;
    onConfirm?: (
      e: React.MouseEvent<HTMLButtonElement | HTMLDivElement>
    ) => void;
  }) => React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  width?: "sm" | "md" | "lg" | "xl";
};

export const confirm = async ({
  heading = "Confirmation",
  body = "Are you sure you want to continue?",
  footer = undefined,
  onConfirm,
  confirmText = "Confirm",
  cancelText = "Cancel",
  width = "md",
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
          className="fixed h-full top-0 left-0 bg-black/30 w-full z-50 grid place-items-center"
          onClick={handleCancel}
        >
          <div
            onClick={(e) => {
              e.stopPropagation();
            }}
            className={cn("modal bg-white rounded-lg", {
              "w-[300px]": width === "sm",
              "w-[400px]": width === "md",
              "w-[550px]": width === "lg",
              "w-[800px]": width === "xl",
            })}
          >
            <div className="header border-b border-b-gray-50 p-3">
              {heading}
            </div>
            <div className="body p-3">{body}</div>
            {typeof footer === "function" ? (
              footer({ onCancel: handleCancel, onConfirm: handleConfirm })
            ) : (
              <div className="footer border-t flex gap-2 justify-end border-t-gray-50 p-3">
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
