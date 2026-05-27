import React, { useEffect, useMemo, useState } from "react";
import {
  LogOut,
  Thermometer,
  Droplets,
  Sun,
  DoorOpen,
  Lightbulb,
  Fan,
  ShieldAlert,
  Users,
  Activity,
  Settings2,
  Plus,
  Trash2,
  Save,
  Zap,
  Power,
  Clock,
  BellRing,
  BellOff,
  Lock,
  AlertTriangle,
  X,
  CheckCircle2,
  Info,
  AlertCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import homeApi from "../api/homeApi";
import ruleApi from "../api/ruleApi";

const DEFAULT_THRESHOLDS = {
  temperatureMin: 20,
  temperatureMax: 35,
  humidityMin: 40,
  humidityMax: 80,
};

const EMPTY_SENSOR_STATE = {
  temp: null,
  humidity: null,
  light: null,
};

const normalizeNumber = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
};

const extractThresholdsFromResponse = (thresholdData) => {
  const source =
    thresholdData?.data || thresholdData?.settings || thresholdData || {};

  return {
    temperatureMin:
      normalizeNumber(
        source.tempMin ?? source.temperatureMin ?? source.minTemp,
      ) ?? DEFAULT_THRESHOLDS.temperatureMin,
    temperatureMax:
      normalizeNumber(
        source.tempMax ?? source.temperatureMax ?? source.maxTemp,
      ) ?? DEFAULT_THRESHOLDS.temperatureMax,
    humidityMin:
      normalizeNumber(
        source.humidMin ?? source.humidityMin ?? source.minHumid,
      ) ?? DEFAULT_THRESHOLDS.humidityMin,
    humidityMax:
      normalizeNumber(
        source.humidMax ?? source.humidityMax ?? source.maxHumid,
      ) ?? DEFAULT_THRESHOLDS.humidityMax,
  };
};

const AppPopup = ({ popup, onClose }) => {
  if (!popup.show) return null;

  const isSuccess = popup.type === "success";
  const isError = popup.type === "error";
  const isWarning = popup.type === "warning";

  const accentClass = isSuccess
    ? "border-emerald-500/70 shadow-[0_0_60px_rgba(16,185,129,0.28)]"
    : isError
      ? "border-red-500/70 shadow-[0_0_60px_rgba(239,68,68,0.28)]"
      : isWarning
        ? "border-orange-500/70 shadow-[0_0_60px_rgba(249,115,22,0.28)]"
        : "border-cyan-500/70 shadow-[0_0_60px_rgba(34,211,238,0.22)]";

  const icon = isSuccess ? (
    <CheckCircle2 className="w-12 h-12 text-emerald-400" />
  ) : isError ? (
    <AlertCircle className="w-12 h-12 text-red-400" />
  ) : isWarning ? (
    <AlertTriangle className="w-12 h-12 text-orange-400" />
  ) : (
    <Info className="w-12 h-12 text-cyan-400" />
  );

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div
        className={`bg-slate-950/90 border-2 ${accentClass} rounded-[2rem] p-6 md:p-8 max-w-lg w-full text-center relative z-10 backdrop-blur-2xl overflow-hidden`}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
        >
          <X size={18} />
        </button>

        <div className="w-24 h-24 bg-white/5 border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
          {icon}
        </div>

        <h2 className="text-2xl md:text-3xl font-black text-white mb-3 tracking-wide">
          {popup.title || "Thông báo"}
        </h2>

        <p className="text-slate-200 text-base md:text-lg whitespace-pre-line leading-relaxed">
          {popup.message}
        </p>

        <button
          onClick={onClose}
          className={`mt-8 w-full font-black uppercase tracking-widest py-4 rounded-2xl transition-all active:scale-95 border ${
            isSuccess
              ? "bg-emerald-500 hover:bg-emerald-400 text-white border-emerald-400/50 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
              : isError
                ? "bg-red-500 hover:bg-red-400 text-white border-red-400/50 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                : isWarning
                  ? "bg-orange-500 hover:bg-orange-400 text-white border-orange-400/50 shadow-[0_0_30px_rgba(249,115,22,0.3)]"
                  : "bg-cyan-500 hover:bg-cyan-400 text-white border-cyan-400/50 shadow-[0_0_30px_rgba(34,211,238,0.25)]"
          }`}
        >
          Đóng
        </button>
      </div>
    </div>
  );
};

export default function HomePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [loading, setLoading] = useState(true);
  const [currentHomeId, setCurrentHomeId] = useState(null);
  const [tenantRole, setTenantRole] = useState("guest");

  const [members, setMembers] = useState([]);
  const [rules, setRules] = useState([]);

  const [newMember, setNewMember] = useState({
    email: "",
    role: "member",
  });

  const [thresholds, setThresholds] = useState(DEFAULT_THRESHOLDS);
  const [thresholdDraft, setThresholdDraft] = useState(DEFAULT_THRESHOLDS);

  const [newRule, setNewRule] = useState({
    name: "",
    description: "",
    conditionFeed: "iot-temp",
    conditionOperator: "gt",
    conditionValue: "",
    actionFeed: "iot-fan",
    actionCommand: "1",
  });

  const [devices, setDevices] = useState({
    mainDoor: {
      feed: "iot-servo",
      status: "0",
      label: "Cửa chính",
      icon: DoorOpen,
      color: "text-blue-400",
      bgGlow: "shadow-blue-500/20",
    },
    livingLight: {
      feed: "iot-light",
      status: "0",
      label: "Đèn phòng khách",
      icon: Lightbulb,
      color: "text-yellow-400",
      bgGlow: "shadow-yellow-500/20",
    },
    livingFan: {
      feed: "iot-fan",
      status: "0",
      label: "Quạt thông minh",
      icon: Fan,
      color: "text-cyan-400",
      bgGlow: "shadow-cyan-500/20",
    },
    pir: {
      feed: "iot-pir",
      motion: "0",
      label: "Cảm biến chuyển động",
      icon: ShieldAlert,
      color: "bg-red-500",
    },
    dht20: EMPTY_SENSOR_STATE,
  });

  const [isMotionAlertEnabled, setIsMotionAlertEnabled] = useState(true);
  const [showMotionPopup, setShowMotionPopup] = useState(false);
  const [isPasswordModeEnabled, setIsPasswordModeEnabled] = useState(false);

  const [thresholdWarning, setThresholdWarning] = useState({
    show: false,
    message: "",
  });

  const [ignoredWarnings, setIgnoredWarnings] = useState({
    tempLow: false,
    tempHigh: false,
    humidityLow: false,
    humidityHigh: false,
  });

  const [dashboardReady, setDashboardReady] = useState(false);
  const [hasSensorData, setHasSensorData] = useState(false);

  const [appPopup, setAppPopup] = useState({
    show: false,
    title: "",
    message: "",
    type: "info",
  });

  const hasAdminAccess = ["owner", "admin"].includes(tenantRole);

  const showPopup = (type, title, message) => {
    setAppPopup({
      show: true,
      type,
      title,
      message,
    });
  };

  const closePopup = () => {
    setAppPopup({
      show: false,
      title: "",
      message: "",
      type: "info",
    });
  };

  const fetchAllData = async (isInitialLoad = false) => {
    try {
      if (isInitialLoad) {
        setLoading(true);
        setDashboardReady(false);
        setHasSensorData(false);
      }

      const homeResponse = await homeApi.getMyHomes();
      const homesArray = Array.isArray(homeResponse)
        ? homeResponse
        : homeResponse.data || homeResponse.homes || [];

      if (!homesArray.length) {
        if (isInitialLoad) {
          setLoading(false);
        }
        showPopup(
          "warning",
          "Chưa có nhà",
          "Bạn chưa được gán vào ngôi nhà nào.",
        );
        return;
      }

      const firstHome = homesArray[0];
      const homeId =
        firstHome?.home?._id || firstHome?.home?.id || firstHome?._id;
      const role = firstHome?.role || firstHome?.tenantRole || "guest";

      setTenantRole(role);
      setCurrentHomeId(homeId);

      const [metrics, membersData, rulesData, thresholdData] =
        await Promise.all([
          homeApi.getMetrics(homeId),
          homeApi.getMembers(homeId),
          ["owner", "admin"].includes(role)
            ? ruleApi.getRules(homeId).catch(() => [])
            : Promise.resolve([]),
          homeApi.getThresholds(homeId).catch(() => null),
        ]);

      const readings =
        metrics?.currentReadings ||
        metrics?.data?.currentReadings ||
        metrics?.data?.readings ||
        {};

      const tempValue = normalizeNumber(readings["iot-temp"]?.value);
      const humidValue = normalizeNumber(readings["iot-humi"]?.value);
      const lightValue = normalizeNumber(readings["iot-lint"]?.value);

      const hasAnySensorReading =
        tempValue !== null || humidValue !== null || lightValue !== null;

      if (hasAnySensorReading) {
        setHasSensorData(true);
      }

      setDevices((prev) => ({
        ...prev,
        mainDoor: {
          ...prev.mainDoor,
          status: readings["iot-servo"]?.value ?? "0",
        },
        livingLight: {
          ...prev.livingLight,
          status: readings["iot-light"]?.value ?? "0",
        },
        livingFan: {
          ...prev.livingFan,
          status: readings["iot-fan"]?.value ?? "0",
        },
        pir: {
          ...prev.pir,
          motion: readings["iot-pir"]?.value ?? "0",
        },
        dht20: {
          temp: tempValue,
          humidity: humidValue,
          light: lightValue,
        },
      }));

      if (readings["iot-pir"]) {
        setIsMotionAlertEnabled(readings["iot-pir"].value === "1");
      }

      if (readings["iot-remote"]) {
        setIsPasswordModeEnabled(readings["iot-remote"].value === "2");
      }

      const fetchedThresholds = extractThresholdsFromResponse(thresholdData);

      setThresholds(fetchedThresholds);
      if (isInitialLoad) {
        setThresholdDraft(fetchedThresholds);
      }

      setMembers(
        Array.isArray(membersData)
          ? membersData
          : membersData.data ||
              membersData.members ||
              membersData.data?.members ||
              [],
      );

      setRules(
        Array.isArray(rulesData)
          ? rulesData
          : rulesData.data || rulesData.rules || rulesData.data?.rules || [],
      );

      if (isInitialLoad) {
        setDashboardReady(true);
      }
    } catch (err) {
      console.error(err);
      if (isInitialLoad) {
        showPopup("error", "Lỗi hệ thống", "Không thể tải dữ liệu ban đầu.");
      }
    } finally {
      if (isInitialLoad) setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData(true);
    const interval = setInterval(() => {
      fetchAllData(false);
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!dashboardReady || !hasSensorData) return;

    if (isMotionAlertEnabled && devices.pir.motion === "1") {
      setShowMotionPopup(true);
    } else if (!isMotionAlertEnabled) {
      setShowMotionPopup(false);
    }
  }, [devices.pir.motion, isMotionAlertEnabled, dashboardReady, hasSensorData]);

  useEffect(() => {
    if (!dashboardReady || !hasSensorData) return;

    const currentTemp = Number(devices.dht20.temp);
    const currentHumid = Number(devices.dht20.humidity);

    if (!Number.isFinite(currentTemp) || !Number.isFinite(currentHumid)) {
      return;
    }

    const tempMin = Number(thresholds.temperatureMin);
    const tempMax = Number(thresholds.temperatureMax);
    const humidMin = Number(thresholds.humidityMin);
    const humidMax = Number(thresholds.humidityMax);

    const msgs = [];
    let hasNewWarning = false;

    if (currentTemp < tempMin) {
      if (!ignoredWarnings.tempLow) {
        msgs.push(
          `Nhiệt độ hiện tại (${currentTemp}°C) thấp hơn ngưỡng an toàn tối thiểu (${tempMin}°C)!`,
        );
        hasNewWarning = true;
      }
    } else if (ignoredWarnings.tempLow) {
      setIgnoredWarnings((prev) => ({ ...prev, tempLow: false }));
    }

    if (currentTemp > tempMax) {
      if (!ignoredWarnings.tempHigh) {
        msgs.push(
          `Nhiệt độ hiện tại (${currentTemp}°C) vượt ngưỡng an toàn tối đa (${tempMax}°C)!`,
        );
        hasNewWarning = true;
      }
    } else if (ignoredWarnings.tempHigh) {
      setIgnoredWarnings((prev) => ({ ...prev, tempHigh: false }));
    }

    if (currentHumid < humidMin) {
      if (!ignoredWarnings.humidityLow) {
        msgs.push(
          `Độ ẩm hiện tại (${currentHumid}%) thấp hơn ngưỡng an toàn tối thiểu (${humidMin}%)!`,
        );
        hasNewWarning = true;
      }
    } else if (ignoredWarnings.humidityLow) {
      setIgnoredWarnings((prev) => ({ ...prev, humidityLow: false }));
    }

    if (currentHumid > humidMax) {
      if (!ignoredWarnings.humidityHigh) {
        msgs.push(
          `Độ ẩm hiện tại (${currentHumid}%) vượt ngưỡng an toàn tối đa (${humidMax}%)!`,
        );
        hasNewWarning = true;
      }
    } else if (ignoredWarnings.humidityHigh) {
      setIgnoredWarnings((prev) => ({ ...prev, humidityHigh: false }));
    }

    if (hasNewWarning) {
      setThresholdWarning({
        show: true,
        message: msgs.join("\n"),
      });
    }
  }, [
    devices.dht20.temp,
    devices.dht20.humidity,
    thresholds.temperatureMin,
    thresholds.temperatureMax,
    thresholds.humidityMin,
    thresholds.humidityMax,
    ignoredWarnings,
    dashboardReady,
    hasSensorData,
  ]);

  const handleCloseThresholdPopup = () => {
    setThresholdWarning({ show: false, message: "" });
    setIgnoredWarnings({
      tempLow: Number(devices.dht20.temp) < Number(thresholds.temperatureMin),
      tempHigh: Number(devices.dht20.temp) > Number(thresholds.temperatureMax),
      humidityLow:
        Number(devices.dht20.humidity) < Number(thresholds.humidityMin),
      humidityHigh:
        Number(devices.dht20.humidity) > Number(thresholds.humidityMax),
    });
  };

  const handleToggleAntiThief = async () => {
    const nextState = !isMotionAlertEnabled;
    setIsMotionAlertEnabled(nextState);

    if (!currentHomeId) return;

    try {
      await homeApi.sendCommand(
        currentHomeId,
        "iot-pir",
        nextState ? "1" : "0",
      );
    } catch (err) {
      console.error("Lỗi khi bật/tắt chế độ chống trộm:", err);
      setIsMotionAlertEnabled(!nextState);
      showPopup("error", "Lỗi", "Không thể đổi trạng thái chế độ chống trộm.");
    }
  };

  const handleTogglePasswordMode = async () => {
    const nextState = !isPasswordModeEnabled;
    setIsPasswordModeEnabled(nextState);

    if (!currentHomeId) return;

    try {
      await homeApi.sendCommand(
        currentHomeId,
        "iot-remote",
        nextState ? "2" : "0",
      );
    } catch (err) {
      console.error("Lỗi khi bật/tắt chế độ mật khẩu:", err);
      setIsPasswordModeEnabled(!nextState);
      showPopup("error", "Lỗi", "Không thể đổi chế độ bảo mật mật khẩu.");
    }
  };

  const handleCloseAlert = async () => {
    setShowMotionPopup(false);
    setDevices((prev) => ({
      ...prev,
      pir: { ...prev.pir, motion: "0" },
    }));

    if (!currentHomeId) return;

    try {
      await homeApi.sendCommand(currentHomeId, devices.pir.feed, "0");
    } catch (err) {
      console.error("Lỗi khi gửi API tắt cảm biến:", err);
      setDevices((prev) => ({
        ...prev,
        pir: { ...prev.pir, motion: "1" },
      }));
      showPopup("error", "Lỗi", "Không thể tắt cảnh báo an ninh.");
    }
  };

  const toggleDevice = async (deviceKey) => {
    const device = devices[deviceKey];
    if (!device?.feed || !currentHomeId) return;

    const current = device.status === "1" ? "1" : "0";
    const next = current === "1" ? "0" : "1";

    setDevices((prev) => ({
      ...prev,
      [deviceKey]: { ...prev[deviceKey], status: next },
    }));

    try {
      await homeApi.sendCommand(currentHomeId, device.feed, next);
    } catch (err) {
      console.error(err);
      setDevices((prev) => ({
        ...prev,
        [deviceKey]: { ...prev[deviceKey], status: current },
      }));
      showPopup(
        "error",
        "Lỗi điều khiển",
        `Không thể gửi lệnh tới ${device.label}.`,
      );
    }
  };

  const handleAddMember = async () => {
    if (!newMember.email || !currentHomeId) {
      showPopup("warning", "Thiếu dữ liệu", "Thiếu email hoặc home.");
      return;
    }
    try {
      await homeApi.addMember(currentHomeId, newMember.email, newMember.role);
      setNewMember({ email: "", role: "member" });
      showPopup("success", "Thành công", "Thêm thành viên thành công.");
      fetchAllData();
    } catch (err) {
      console.error(err.response?.data || err);
      showPopup(
        "error",
        "Không thể thêm thành viên",
        err.response?.data?.message || "Không thể thêm thành viên.",
      );
    }
  };

  const handleDeleteMember = async (userId) => {
    try {
      await homeApi.removeMember(currentHomeId, userId);
      showPopup("success", "Thành công", "Đã xóa thành viên.");
      fetchAllData();
    } catch (err) {
      console.error(err.response?.data || err);
      showPopup(
        "error",
        "Không thể xóa thành viên",
        err.response?.data?.message || "Không thể xóa thành viên.",
      );
    }
  };

  const handleSaveThreshold = async () => {
    try {
      const tMin = Number(thresholdDraft.temperatureMin);
      const tMax = Number(thresholdDraft.temperatureMax);
      const hMin = Number(thresholdDraft.humidityMin);
      const hMax = Number(thresholdDraft.humidityMax);

      if ([tMin, tMax, hMin, hMax].some((v) => Number.isNaN(v))) {
        showPopup(
          "warning",
          "Giá trị không hợp lệ",
          "Vui lòng nhập giá trị số hợp lệ cho tất cả ngưỡng!",
        );
        return;
      }

      if (tMin > tMax) {
        showPopup(
          "warning",
          "Ngưỡng không hợp lệ",
          "Ngưỡng nhiệt độ tối thiểu không được lớn hơn ngưỡng tối đa!",
        );
        return;
      }

      if (hMin > hMax) {
        showPopup(
          "warning",
          "Ngưỡng không hợp lệ",
          "Ngưỡng độ ẩm tối thiểu không được lớn hơn ngưỡng tối đa!",
        );
        return;
      }

      const payload = {
        tempMax: tMax,
        tempMin: tMin,
        humidMax: hMax,
        humidMin: hMin,
      };

      await homeApi.updateThresholds(currentHomeId, payload);

      const savedThresholds = {
        temperatureMin: tMin,
        temperatureMax: tMax,
        humidityMin: hMin,
        humidityMax: hMax,
      };

      setThresholds(savedThresholds);
      setThresholdDraft(savedThresholds);

      showPopup("success", "Thành công", "Cập nhật ngưỡng thành công.");

      setIgnoredWarnings({
        tempLow: false,
        tempHigh: false,
        humidityLow: false,
        humidityHigh: false,
      });
    } catch (err) {
      console.error(
        "Lỗi từ server khi save threshold:",
        err.response?.data || err,
      );
      showPopup(
        "error",
        "Lỗi cập nhật threshold",
        err.response?.data?.message || "Lỗi 400: Không thể cập nhật threshold.",
      );
    }
  };

  const handleAddRule = async () => {
    if (!newRule.name || !newRule.conditionValue || !currentHomeId) {
      showPopup(
        "warning",
        "Thiếu dữ liệu",
        "Vui lòng điền đầy đủ tên và giá trị điều kiện.",
      );
      return;
    }

    try {
      const ruleData = {
        name: newRule.name,
        description: newRule.description || "Tạo từ Dashboard",
        enabled: true,
        trigger: {
          type: "sensor",
          feed: newRule.conditionFeed,
        },
        conditions: [
          {
            field: "value",
            operator: newRule.conditionOperator,
            value: Number(newRule.conditionValue),
          },
        ],
        actions: [
          {
            type: "device_command",
            feed: newRule.actionFeed,
            command: newRule.actionCommand,
          },
        ],
        cooldown_seconds: 60,
      };

      await ruleApi.createRule(currentHomeId, ruleData);
      showPopup("success", "Thành công", "Đã thêm luật tự động hóa.");
      setNewRule({ ...newRule, name: "", description: "", conditionValue: "" });
      fetchAllData();
    } catch (err) {
      console.error(err.response?.data);
      showPopup(
        "error",
        "Lỗi khi thêm luật",
        err.response?.data?.message || "Lỗi khi thêm luật (400 Bad Request).",
      );
    }
  };

  const handleToggleRule = async (rule) => {
    try {
      const updatedRule = { ...rule, enabled: !rule.enabled };
      await ruleApi.updateRule(rule._id, updatedRule);
      fetchAllData();
      showPopup("success", "Thành công", "Đã cập nhật trạng thái luật.");
    } catch (err) {
      console.error(err);
      showPopup("error", "Lỗi", "Lỗi khi cập nhật trạng thái luật.");
    }
  };

  const handleDeleteRule = async (ruleId) => {
    try {
      await ruleApi.deleteRule(ruleId);
      fetchAllData();
      showPopup("success", "Thành công", "Đã xóa luật.");
    } catch (err) {
      console.error(err);
      showPopup("error", "Lỗi", "Lỗi khi xóa luật.");
    }
  };

  const deviceList = useMemo(
    () => [devices.mainDoor, devices.livingLight, devices.livingFan],
    [devices],
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderOperator = (op) => {
    if (op === "gt") return ">";
    if (op === "lt") return "<";
    if (op === "eq") return "==";
    return op;
  };

  const renderSensorValue = (value, unit = "") => {
    if (value === null || value === undefined || value === "") return "--";
    return `${value}${unit}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090b14] flex flex-col items-center justify-center text-white relative overflow-hidden">
        <div className="absolute w-64 h-64 bg-cyan-500/20 rounded-full blur-[80px] animate-pulse"></div>
        <Zap className="w-16 h-16 text-cyan-400 animate-bounce mb-4 relative z-10" />
        <h2 className="text-2xl font-bold tracking-widest relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
          INITIALIZING SYSTEM...
        </h2>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-slate-100 font-sans pb-20 relative overflow-x-hidden">
      <style>{`
        @keyframes slow-pan {
          0% { transform: scale(1.1) translate(0, 0); }
          50% { transform: scale(1.15) translate(-1%, -1%); }
          100% { transform: scale(1.1) translate(0, 0); }
        }
        .animate-slow-pan {
          animation: slow-pan 30s ease-in-out infinite;
        }
        .glass-panel {
          background: rgba(15, 23, 42, 0.4);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        }
      `}</style>

      <div className="fixed inset-0 z-[-1] overflow-hidden bg-[#020617]">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=2560&auto=format&fit=crop')] bg-cover bg-center animate-slow-pan opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/80 via-[#020617]/60 to-[#020617]/90" />
        <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-cyan-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse" />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-blue-600/20 rounded-full blur-[120px] mix-blend-screen animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <header className="glass-panel sticky top-0 z-40 mb-8 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.4)]">
              <img
                src="/LOGO.png"
                alt="YOLO HOME"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
                YOLO <span className="text-cyan-400">HOME</span>
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
                  System Online • Role:{" "}
                  <span className="text-cyan-300">{tenantRole}</span>
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-red-400 border border-white/5 hover:border-red-500/30 transition-all backdrop-blur-md"
          >
            <LogOut size={16} />
            <span className="hidden md:inline font-semibold text-sm">
              Logout
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 space-y-8 relative z-10">
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group hover:border-orange-500/30 transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-[40px] group-hover:bg-orange-500/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">
                  Nhiệt độ
                </p>
                <h2 className="text-4xl font-black text-white flex items-end gap-1">
                  {renderSensorValue(devices.dht20.temp)}
                  <span className="text-xl text-slate-500 mb-1">°C</span>
                </h2>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
                <Thermometer />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group hover:border-blue-500/30 transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-[40px] group-hover:bg-blue-500/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">
                  Độ ẩm
                </p>
                <h2 className="text-4xl font-black text-white flex items-end gap-1">
                  {renderSensorValue(devices.dht20.humidity)}
                  <span className="text-xl text-slate-500 mb-1">%</span>
                </h2>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                <Droplets />
              </div>
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 relative overflow-hidden group hover:border-yellow-500/30 transition-all duration-500">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/10 rounded-full blur-[40px] group-hover:bg-yellow-500/20 transition-all" />
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">
                  Ánh sáng
                </p>
                <h2 className="text-4xl font-black text-white flex items-end gap-1">
                  {renderSensorValue(devices.dht20.light)}
                  <span className="text-xl text-slate-500 mb-1">lx</span>
                </h2>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-yellow-400 shadow-[0_0_15px_rgba(234,179,8,0.1)]">
                <Sun />
              </div>
            </div>
          </div>

          <div
            className={`col-span-1 lg:col-span-2 rounded-3xl p-6 relative overflow-hidden transition-all duration-500 border ${
              devices.pir.motion === "1" && isMotionAlertEnabled
                ? "bg-red-950/40 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.3)]"
                : "glass-panel"
            }`}
          >
            {devices.pir.motion === "1" && isMotionAlertEnabled && (
              <div className="absolute inset-0 bg-red-500/10 animate-pulse pointer-events-none" />
            )}
            <div className="flex items-center justify-between relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">
                  An ninh Hệ thống
                </p>
                <h2
                  className={`text-2xl lg:text-3xl font-black ${
                    devices.pir.motion === "1" && isMotionAlertEnabled
                      ? "text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.8)]"
                      : "text-white"
                  }`}
                >
                  {!isMotionAlertEnabled
                    ? "Đã vô hiệu hóa"
                    : devices.pir.motion === "1"
                      ? "Phát hiện đột nhập!"
                      : "Khu vực an toàn"}
                </h2>
              </div>
              <div
                className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-colors ${
                  devices.pir.motion === "1" && isMotionAlertEnabled
                    ? "bg-red-500 text-white border-red-400 animate-bounce shadow-[0_0_20px_rgba(239,68,68,0.6)]"
                    : "bg-white/5 border-white/10 text-slate-400"
                }`}
              >
                <ShieldAlert />
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                {isMotionAlertEnabled ? (
                  <BellRing size={16} className="text-cyan-400" />
                ) : (
                  <BellOff size={16} className="text-slate-500" />
                )}
                Chế độ chống trộm
              </div>
              <button
                onClick={handleToggleAntiThief}
                className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative focus:outline-none ${
                  isMotionAlertEnabled
                    ? "bg-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                    : "bg-white/10"
                }`}
              >
                <div
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                    isMotionAlertEnabled ? "translate-x-6" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 border border-cyan-500/30">
              <Activity className="text-cyan-400" size={20} />
            </div>
            <h2 className="text-2xl font-black text-white tracking-wide">
              Điều khiển thiết bị
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {deviceList.map((device) => {
              const Icon = device.icon;
              const isOn = device.status === "1";

              return (
                <div
                  key={device.feed}
                  className={`relative overflow-hidden rounded-3xl p-6 transition-all duration-500 border ${
                    isOn
                      ? `glass-panel border-white/20 ${device.bgGlow}`
                      : `bg-[#0f172a]/60 backdrop-blur-md border-white/5`
                  }`}
                >
                  {isOn && (
                    <div
                      className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] opacity-10 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at center, currentColor 0%, transparent 60%)`,
                        color: "inherit",
                      }}
                    />
                  )}

                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-xl font-bold text-white">
                            {device.label}
                          </h3>
                          <p
                            className={`text-sm mt-1 font-medium ${
                              isOn ? device.color : "text-slate-500"
                            }`}
                          >
                            {isOn ? "ĐANG HOẠT ĐỘNG" : "ĐÃ TẮT"}
                          </p>
                        </div>
                        <div
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                            isOn
                              ? `bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.1)] ${device.color}`
                              : "bg-slate-800/50 text-slate-500"
                          }`}
                        >
                          <Icon size={28} />
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (device.feed === "iot-servo")
                            toggleDevice("mainDoor");
                          if (device.feed === "iot-light")
                            toggleDevice("livingLight");
                          if (device.feed === "iot-fan")
                            toggleDevice("livingFan");
                        }}
                        className={`w-full py-4 rounded-xl font-bold tracking-wider uppercase transition-all duration-300 text-sm ${
                          isOn
                            ? "bg-white/10 text-white hover:bg-white/20 border border-white/20"
                            : "bg-cyan-500 text-black hover:bg-cyan-400 hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                        }`}
                      >
                        {isOn ? "Tắt nguồn" : "Bật nguồn"}
                      </button>
                    </div>

                    {device.feed === "iot-servo" && (
                      <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                          <Lock
                            size={16}
                            className={
                              isPasswordModeEnabled
                                ? "text-blue-400"
                                : "text-slate-500"
                            }
                          />
                          Bảo mật mật khẩu
                        </div>
                        <button
                          onClick={handleTogglePasswordMode}
                          className={`w-12 h-6 rounded-full p-1 transition-colors duration-300 relative focus:outline-none ${
                            isPasswordModeEnabled
                              ? "bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
                              : "bg-white/10"
                          }`}
                        >
                          <div
                            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${
                              isPasswordModeEnabled
                                ? "translate-x-6"
                                : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {hasAdminAccess && (
          <section className="space-y-4">
            <div className="flex items-center gap-3 mt-4">
              <div className="p-2 rounded-lg bg-yellow-500/20 border border-yellow-500/30">
                <Zap className="text-yellow-400" size={20} />
              </div>
              <h2 className="text-2xl font-black text-white tracking-wide">
                Trung tâm Tự động hóa
              </h2>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <div className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col gap-4">
                <h3 className="font-semibold text-slate-400 uppercase tracking-wider text-sm mb-2">
                  Quy tắc hiện tại
                </h3>
                <div className="space-y-3 overflow-y-auto max-h-[400px] pr-2 custom-scrollbar">
                  {rules.length === 0 ? (
                    <div className="text-center py-10 bg-white/5 rounded-2xl border border-dashed border-white/10">
                      <p className="text-slate-500">
                        Chưa thiết lập quy tắc tự động hóa.
                      </p>
                    </div>
                  ) : (
                    rules.map((rule) => {
                      const firstAction = rule.actions?.[0] || {};
                      const isTimeTrigger = rule.trigger?.type === "time";
                      const conditions = rule.conditions || [];

                      return (
                        <div
                          key={rule._id}
                          className={`border rounded-2xl p-5 flex items-center justify-between transition-all backdrop-blur-sm ${
                            rule.enabled
                              ? "bg-white/10 border-yellow-500/30 shadow-[0_4px_20px_rgba(0,0,0,0.2)] hover:border-yellow-500/50"
                              : "bg-black/20 border-white/5 opacity-70"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-3">
                              <div
                                className={`p-1.5 rounded-lg ${
                                  isTimeTrigger
                                    ? "bg-blue-500/20 text-blue-400"
                                    : "bg-yellow-500/20 text-yellow-400"
                                }`}
                              >
                                {isTimeTrigger ? (
                                  <Clock size={16} />
                                ) : (
                                  <Activity size={16} />
                                )}
                              </div>
                              <h4
                                className={`font-bold text-lg ${
                                  rule.enabled ? "text-white" : "text-slate-400"
                                }`}
                              >
                                {rule.name}
                              </h4>
                            </div>

                            <div className="text-sm text-slate-300 mt-3 font-mono bg-black/30 p-2 rounded-lg inline-block border border-white/5">
                              {isTimeTrigger ? (
                                <>
                                  <span className="text-slate-500">
                                    Hẹn giờ:
                                  </span>{" "}
                                  <span className="text-yellow-400 font-bold">
                                    {rule.trigger.cron}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span className="text-slate-500">NẾU</span>{" "}
                                  <span className="text-cyan-400 font-bold">
                                    {rule.trigger?.feed}
                                  </span>{" "}
                                  {conditions.map((cond, index) => (
                                    <React.Fragment key={index}>
                                      <span className="text-yellow-500 font-bold px-1">
                                        {renderOperator(cond.operator)}
                                      </span>
                                      <span className="text-white font-bold">
                                        {cond.value}
                                      </span>
                                      {index < conditions.length - 1 && (
                                        <span className="text-slate-500 mx-1">
                                          VÀ
                                        </span>
                                      )}
                                    </React.Fragment>
                                  ))}
                                </>
                              )}
                              <span className="text-slate-500 mx-2">THÌ</span>
                              <span
                                className={
                                  firstAction.command === "1"
                                    ? "text-emerald-400"
                                    : "text-red-400"
                                }
                              >
                                {firstAction.command === "1" ? "BẬT" : "TẮT"}
                              </span>{" "}
                              <span className="text-white font-bold">
                                {firstAction.feed}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handleToggleRule(rule)}
                              className={`p-3 rounded-xl transition-all border ${
                                rule.enabled
                                  ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.15)]"
                                  : "bg-white/5 text-slate-500 border-white/5 hover:bg-white/10"
                              }`}
                            >
                              <Power size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteRule(rule._id)}
                              className="p-3 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white hover:shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="glass-panel border-t-[3px] border-t-cyan-500 rounded-3xl p-6 md:p-8">
                <h3 className="font-semibold text-white text-lg mb-6 flex items-center gap-2">
                  <Plus className="text-cyan-400" /> Thêm kịch bản thông minh
                </h3>
                <div className="space-y-5">
                  <div>
                    <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                      Tên kịch bản
                    </label>
                    <input
                      type="text"
                      placeholder="VD: Bật quạt khi trời nóng..."
                      value={newRule.name}
                      onChange={(e) =>
                        setNewRule({ ...newRule, name: e.target.value })
                      }
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all text-white placeholder-slate-600"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                        Cảm biến
                      </label>
                      <select
                        value={newRule.conditionFeed}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            conditionFeed: e.target.value,
                          })
                        }
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3.5 outline-none focus:border-cyan-500 text-white appearance-none"
                      >
                        <option value="iot-temp">Nhiệt độ</option>
                        <option value="iot-lint">Ánh sáng</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                        Điều kiện
                      </label>
                      <select
                        value={newRule.conditionOperator}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            conditionOperator: e.target.value,
                          })
                        }
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3.5 outline-none focus:border-cyan-500 text-center font-mono text-yellow-400 font-bold appearance-none"
                      >
                        <option value="gt">{"> Lớn hơn"}</option>
                        <option value="lt">{"< Nhỏ hơn"}</option>
                        <option value="eq">{"= Bằng"}</option>
                      </select>
                    </div>

                    <div className="col-span-1">
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                        Giá trị
                      </label>
                      <input
                        type="number"
                        placeholder="VD: 30"
                        value={newRule.conditionValue}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            conditionValue: e.target.value,
                          })
                        }
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3.5 outline-none focus:border-cyan-500 text-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/5">
                    <div>
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                        Hành động lên
                      </label>
                      <select
                        value={newRule.actionFeed}
                        onChange={(e) =>
                          setNewRule({ ...newRule, actionFeed: e.target.value })
                        }
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3.5 outline-none focus:border-cyan-500 text-white appearance-none"
                      >
                        <option value="iot-fan">Quạt thông minh</option>
                        <option value="iot-light">Đèn phòng khách</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 uppercase tracking-widest font-bold mb-2 block">
                        Lệnh
                      </label>
                      <select
                        value={newRule.actionCommand}
                        onChange={(e) =>
                          setNewRule({
                            ...newRule,
                            actionCommand: e.target.value,
                          })
                        }
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-3.5 outline-none focus:border-cyan-500 text-white appearance-none"
                      >
                        <option value="1">🟢 Bật / Mở</option>
                        <option value="0">🔴 Tắt / Đóng</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleAddRule}
                    className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 mt-4 shadow-[0_4px_20px_rgba(6,182,212,0.4)] transition-all hover:-translate-y-1"
                  >
                    <Zap size={18} fill="currentColor" />
                    Khởi tạo Kịch bản
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="grid grid-cols-1 xl:grid-cols-2 gap-6 pb-10">
          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-purple-500/20 border border-purple-500/30">
                <Users className="text-purple-400" size={20} />
              </div>
              <h2 className="text-2xl font-black text-white">
                Quản lý Thành viên
              </h2>
            </div>

            <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
              {members.map((member, index) => (
                <div
                  key={member.user?._id || member._id || index}
                  className="bg-black/30 border border-white/5 rounded-2xl p-4 flex items-center justify-between hover:bg-black/40 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold text-lg">
                      {(member.email || member.user?.email || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">
                        {member.email || member.user?.email}
                      </h3>
                      <p className="text-cyan-400 text-xs font-mono mt-0.5 uppercase tracking-widest">
                        {member.role}
                      </p>
                    </div>
                  </div>
                  {tenantRole === "owner" && (
                    <button
                      onClick={() =>
                        handleDeleteMember(member.userId || member._id)
                      }
                      className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {tenantRole === "owner" && (
              <div className="space-y-3 p-5 rounded-2xl bg-white/5 border border-white/5">
                <h4 className="text-sm font-semibold text-slate-300 mb-3">
                  Thêm người dùng mới
                </h4>
                <input
                  type="email"
                  placeholder="Nhập địa chỉ Email"
                  value={newMember.email}
                  onChange={(e) =>
                    setNewMember({ ...newMember, email: e.target.value })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 outline-none text-white focus:border-purple-500"
                />
                <select
                  value={newMember.role}
                  onChange={(e) =>
                    setNewMember({ ...newMember, role: e.target.value })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 outline-none text-white focus:border-purple-500 appearance-none"
                >
                  <option value="member">Thành viên (Member)</option>
                  <option value="admin">Quản trị viên (Admin)</option>
                </select>
                <button
                  onClick={handleAddMember}
                  className="w-full bg-purple-500 hover:bg-purple-400 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_4px_20px_rgba(168,85,247,0.3)] mt-2"
                >
                  <Plus size={18} />
                  Mời vào nhà
                </button>
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6 md:p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30">
                <Settings2 className="text-emerald-400" size={20} />
              </div>
              <h2 className="text-2xl font-black text-white">
                Cấu hình Môi trường
              </h2>
            </div>

            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Thiết lập ngưỡng cảnh báo cho không gian sống. Hệ thống sẽ tự động
              giám sát và điều chỉnh dựa trên các thông số này.
            </p>

            <div className="space-y-6">
              <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
                <label className="flex items-center gap-2 text-sm text-slate-300 font-bold uppercase tracking-widest mb-3">
                  <Thermometer size={16} className="text-orange-400" /> Ngưỡng
                  Nhiệt độ Tối thiểu (°C)
                </label>
                <input
                  type="number"
                  value={thresholdDraft.temperatureMin}
                  onChange={(e) =>
                    setThresholdDraft({
                      ...thresholdDraft,
                      temperatureMin: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none text-white font-mono text-lg focus:border-emerald-500"
                />
              </div>

              <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
                <label className="flex items-center gap-2 text-sm text-slate-300 font-bold uppercase tracking-widest mb-3">
                  <Thermometer size={16} className="text-red-400" /> Ngưỡng
                  Nhiệt độ Tối đa (°C)
                </label>
                <input
                  type="number"
                  value={thresholdDraft.temperatureMax}
                  onChange={(e) =>
                    setThresholdDraft({
                      ...thresholdDraft,
                      temperatureMax: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none text-white font-mono text-lg focus:border-emerald-500"
                />
              </div>

              <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
                <label className="flex items-center gap-2 text-sm text-slate-300 font-bold uppercase tracking-widest mb-3">
                  <Droplets size={16} className="text-blue-400" /> Ngưỡng Độ ẩm
                  Tối thiểu (%)
                </label>
                <input
                  type="number"
                  value={thresholdDraft.humidityMin}
                  onChange={(e) =>
                    setThresholdDraft({
                      ...thresholdDraft,
                      humidityMin: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none text-white font-mono text-lg focus:border-emerald-500"
                />
              </div>

              <div className="bg-black/20 p-5 rounded-2xl border border-white/5">
                <label className="flex items-center gap-2 text-sm text-slate-300 font-bold uppercase tracking-widest mb-3">
                  <Droplets size={16} className="text-cyan-400" /> Ngưỡng Độ ẩm
                  Tối đa (%)
                </label>
                <input
                  type="number"
                  value={thresholdDraft.humidityMax}
                  onChange={(e) =>
                    setThresholdDraft({
                      ...thresholdDraft,
                      humidityMax: e.target.value,
                    })
                  }
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-4 outline-none text-white font-mono text-lg focus:border-emerald-500"
                />
              </div>

              <button
                onClick={handleSaveThreshold}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_4px_20px_rgba(16,185,129,0.3)] mt-4"
              >
                <Save size={18} />
                Lưu cấu hình hệ thống
              </button>
            </div>
          </div>
        </section>
      </main>

      {thresholdWarning.show && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Zz4+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNDksIDExNSwgMjIsIDAuNSkiLz48L3N2Zz4=')] opacity-20 animate-[spin_60s_linear_infinite]" />

          <div className="absolute w-full h-full animate-pulse flex items-center justify-center pointer-events-none">
            <div className="w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-orange-600/30 rounded-full blur-[100px]"></div>
          </div>

          <div className="bg-slate-950/80 border-2 border-orange-500/80 rounded-[2rem] p-8 md:p-12 max-w-lg w-full text-center shadow-[0_0_80px_rgba(249,115,22,0.5)] relative z-10 transform transition-all backdrop-blur-2xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-orange-500 animate-pulse"></div>

            <div className="w-32 h-32 bg-orange-500/10 border border-orange-500/30 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <div className="absolute inset-0 rounded-full border border-orange-500 animate-ping opacity-20"></div>
              <AlertTriangle className="text-orange-500 w-16 h-16 animate-pulse" />
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-orange-400 to-orange-600 mb-4 tracking-widest uppercase">
              Cảnh báo Môi trường!
            </h2>
            <p className="text-orange-200 text-lg md:text-xl mb-10 font-medium leading-relaxed whitespace-pre-line">
              {thresholdWarning.message}
            </p>

            <button
              onClick={handleCloseThresholdPopup}
              className="w-full bg-orange-500 hover:bg-orange-400 text-white font-black uppercase tracking-widest py-5 rounded-2xl transition-all active:scale-95 shadow-[0_0_30px_rgba(249,115,22,0.4)] border border-orange-400/50"
            >
              Đã hiểu & Bỏ qua
            </button>
          </div>
        </div>
      )}

      {showMotionPopup && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 backdrop-blur-xl bg-black/60">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2Zz4+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyMzksIDY4LCA2OCwgMC41KSIvPjwvc3ZnPg==')] opacity-20 animate-[spin_60s_linear_infinite]" />

          <div className="absolute w-full h-full animate-pulse flex items-center justify-center pointer-events-none">
            <div className="w-[80vw] h-[80vw] max-w-[800px] max-h-[800px] bg-red-600/30 rounded-full blur-[100px]"></div>
          </div>

          <div className="bg-slate-950/80 border-2 border-red-500/80 rounded-[2rem] p-8 md:p-12 max-w-lg w-full text-center shadow-[0_0_80px_rgba(239,68,68,0.5)] relative z-10 transform transition-all backdrop-blur-2xl overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-red-500 animate-pulse"></div>

            <div className="w-32 h-32 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <div className="absolute inset-0 rounded-full border border-red-500 animate-ping opacity-20"></div>
              <ShieldAlert className="text-red-500 w-16 h-16 animate-pulse" />
            </div>

            <h2 className="text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-red-400 to-red-600 mb-4 tracking-widest uppercase">
              Cảnh báo an ninh!
            </h2>
            <p className="text-red-200 text-lg md:text-xl mb-10 font-medium leading-relaxed">
              Phát hiện có chuyển động bất thường trong khu vực giám sát. Vui
              lòng kiểm tra camera ngay lập tức.
            </p>

            <button
              onClick={handleCloseAlert}
              className="w-full bg-red-500 hover:bg-red-400 text-white font-black uppercase tracking-widest py-5 rounded-2xl transition-all active:scale-95 shadow-[0_0_30px_rgba(239,68,68,0.4)] border border-red-400/50"
            >
              Xác nhận & Tắt báo động
            </button>
          </div>
        </div>
      )}

      <AppPopup popup={appPopup} onClose={closePopup} />
    </div>
  );
}
