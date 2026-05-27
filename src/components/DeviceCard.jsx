import { Power } from "lucide-react";

export default function DeviceCard({
  title,
  feed,
  status,
  icon: Icon,
  onToggle,
  colorClass,
}) {
  const isOnh = status === "1";

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className={`p-3 rounded-full ${isOnh ? colorClass.bgActive : "bg-gray-100 text-gray-400"}`}
          >
            <Icon
              className={`h-6 w-6 ${isOnh && feed === "iot-fan" ? "animate-spin" : ""}`}
            />
          </div>
          <span className="font-semibold text-lg">{title}</span>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-sm font-medium ${isOnh ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}
        >
          {isOnh ? "ĐANG BẬT" : "ĐÃ TẮT"}
        </span>
      </div>
      <button
        onClick={() => onToggle(feed, status)}
        className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition ${isOnh ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"}`}
      >
        <Power className="h-5 w-5" />
        {isOnh ? "Tắt" : "Bật"}
      </button>
    </div>
  );
}
