import { IoGameControllerOutline } from "react-icons/io5";

// One consistent block for "nothing here" and "something went wrong".
// Pass `actions` as buttons or links that help the visitor move on.
export default function EmptyState({ icon: Icon = IoGameControllerOutline, title, message, actions, tone = "neutral" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="flex flex-col items-center text-center py-16 px-4 max-w-md mx-auto"
    >
      <div
        className={`w-14 h-14 rounded-full flex items-center justify-center mb-5 ${
          tone === "error" ? "bg-red-500/10 text-red-300" : "bg-gray-700/60 text-gray-300"
        }`}
      >
        <Icon className="text-2xl" aria-hidden="true" />
      </div>
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      {message && <p className="mt-2 text-sm text-gray-400 leading-relaxed">{message}</p>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
