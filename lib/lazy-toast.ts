type ToastOptions = Record<string, unknown>;

function invokeToast(
  method: "success" | "error" | "info" | "warning" | "message" | "loading",
  message: string,
  options?: ToastOptions
): void {
  if (typeof window === "undefined") return;
  import("sonner")
    .then(({ toast }) => {
      const fn = toast[method] as (msg: string, opts?: ToastOptions) => unknown;
      if (typeof fn === "function") {
        fn(message, options);
      } else {
        toast(message, options);
      }
    })
    .catch(() => {});
}

export const toast = Object.assign(
  (message: string, options?: ToastOptions) => invokeToast("message", message, options),
  {
    success: (message: string, options?: ToastOptions) => invokeToast("success", message, options),
    error: (message: string, options?: ToastOptions) => invokeToast("error", message, options),
    info: (message: string, options?: ToastOptions) => invokeToast("info", message, options),
    warning: (message: string, options?: ToastOptions) => invokeToast("warning", message, options),
    loading: (message: string, options?: ToastOptions) => invokeToast("loading", message, options),
    message: (message: string, options?: ToastOptions) => invokeToast("message", message, options),
    dismiss: (id?: string | number) => {
      if (typeof window === "undefined") return;
      import("sonner")
        .then((m) => m.toast.dismiss(id))
        .catch(() => {});
    },
  }
);
