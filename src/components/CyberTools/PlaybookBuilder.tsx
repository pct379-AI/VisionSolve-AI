import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Layers,
  Plus,
  Trash2,
  Save,
  Download,
  Upload,
  Play,
  CheckCircle2,
  AlertTriangle,
  GripVertical,
  Clock,
  Bot,
  User,
  Code,
  Copy,
  FileText,
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Sparkles,
  ExternalLink,
  Shield,
  ShieldAlert,
  RotateCcw,
  FileJson,
  Zap,
  Check,
  HelpCircle,
  Eye,
  ListChecks,
  CheckSquare,
  Square,
  StickyNote,
  Edit2,
  X,
  BookmarkCheck,
  CheckCheck
} from "lucide-react";
import {
  MitreTechnique,
  PlaybookStep,
  PlaybookActionItem,
  IncidentPlaybook,
  MitreTactic,
  IncidentPhase,
  AutomationLevel
} from "../../types/playbook";
import {
  MITRE_TACTICS_LIST,
  MITRE_TECHNIQUES_CATALOG,
  DEFAULT_PLAYBOOK_TEMPLATES
} from "../../data/mitrePlaybookData";
import { useToast } from "../../context/ToastContext";
import { useActivityLog } from "../../context/ActivityLogContext";

const STORAGE_KEY = "cyberlab_mitre_playbooks_v1";

const ACTION_PRESETS = [
  "Chụp memory dump (WinPmem / Procdump)",
  "Khóa kết nối mạng card Ethernet (Quarantine)",
  "Kiểm tra Event ID & log EDR",
  "Thu hồi Token & reset mật khẩu tài khoản",
  "Chặn IP / Domain độc hại tại Firewall",
  "Xác thực tính toàn vẹn bản sao lưu",
  "Truy quét webshell / backdoor",
  "Báo cáo sơ bộ cho Incident Commander"
];

// Context-aware action items & notes generator for newly dropped MITRE techniques
function getTechniqueInitialActionItemsAndNotes(technique: MitreTechnique): {
  actionItems: PlaybookActionItem[];
  customNotes: string;
} {
  const tid = technique.id;
  const now = Date.now();
  let items: string[] = [];
  let note = "";

  if (tid === "T1486") {
    items = [
      "Gửi tín hiệu đóng băng tiến trình (SIGSTOP) tới PID có entropy file > 7.8",
      "Cô lập card mạng máy bị ảnh hưởng khỏi VLAN mạng nội bộ",
      "Kiểm tra tính toàn vẹn bản sao lưu bất biến (Immutable Backup / ZFS)"
    ];
    note = "Ưu tiên bảo toàn RAM; ghi nhận hash SHA256 file ransom và cập nhật blacklist EDR.";
  } else if (tid === "T1003") {
    items = [
      "Kiểm tra Event ID 10 Sysmon (ProcessAccess tới lsass.exe)",
      "Thu hồi toàn bộ Kerberos TGT & reset mật khẩu tài khoản bị dump",
      "Kích hoạt Windows Defender Credential Guard trên toàn domain"
    ];
    note = "Kiểm tra xem kẻ tấn công đã thu thập vé Silver/Golden Ticket hay chưa; đối chiếu log DC.";
  } else if (tid === "T1059") {
    items = [
      "Truy vết Parent Process ID & dòng lệnh thực thi qua Event ID 4688 / Sysmon 1",
      "Thu thập PowerShell ScriptBlockLogs (Event ID 4104)",
      "Chặn thực thi script từ thư mục tạm (%AppData%, %Temp%)"
    ];
    note = "Bóc tách payload Base64 encoded (-enc) và giải mã để xác định C2 server kết nối tới.";
  } else if (tid === "T1070" || tid === "T1070.001") {
    items = [
      "Kiểm tra sự kiện xóa log Event ID 1102 (Security) và Event ID 104 (System)",
      "Truy tìm tài khoản người dùng và nguồn IP thực hiện lệnh xóa log",
      "Khôi phục bản sao lưu log dự phòng từ máy chủ SIEM tập trung hoặc VSS snapshot"
    ];
    note = "Đối chiếu múi giờ xảy ra Event 1102 với các cảnh báo mạng để dựng lại chuỗi hành động của kẻ tấn công.";
  } else if (tid === "T1566") {
    items = [
      "Kiểm tra header email rà soát sender IP, SPF/DKIM/DMARC",
      "Xóa thu hồi bức thư trên toàn bộ hòm thư trong tổ chức (Mailbox Purge)",
      "Chặn domain/URL lừa đảo trên Secure Email Gateway và DNS sinkhole"
    ];
    note = "Liên hệ người dùng đã mở tệp đính kèm để tiến hành kiểm tra máy trạm ngay lập tức.";
  } else if (tid === "T1190") {
    items = [
      "Bật rule WAF chặn exploit pattern & chặn IP nguồn",
      "Rà soát access log web server tìm request mã 200/500 tương ứng URL bị khai thác",
      "Cô lập container/service bị xâm nhập và vá lỗ hổng"
    ];
    note = "Kiểm tra thư mục web root xem kẻ tấn công có tải lên webshell hoặc backdoor hay không.";
  } else if (tid === "T1021") {
    items = [
      "Chặn cổng TCP 445 / 3389 giữa các VLAN người dùng",
      "Kiểm tra các phiên SMB mở bất thường qua lệnh net session",
      "Xác thực tính hợp lệ của tài khoản thực hiện kết nối ngang"
    ];
    note = "Phát hiện kỹ thuật Pass-the-Hash hoặc lây lan qua công cụ PsExec / WMI.";
  } else {
    items = [
      `Xác minh chỉ số IOC và phạm vi ảnh hưởng của kỹ thuật ${technique.id}`,
      `Thu thập nhật ký sự kiện và log artifact liên quan đến ${technique.tactic}`,
      `Áp dụng biện pháp ngăn chặn đề xuất: ${technique.suggestedAction.slice(0, 60)}...`
    ];
    note = `Kỹ thuật ${technique.id} (${technique.name}). Ghi chép mã ticket sự cố và tiến độ xử lý của ca trực.`;
  }

  return {
    actionItems: items.map((text, i) => ({
      id: `ai-${now}-${i + 1}`,
      text,
      completed: false
    })),
    customNotes: note
  };
}

export const PlaybookBuilder: React.FC = () => {
  const { toast } = useToast();
  const { addActivity } = useActivityLog();

  // Custom action items input state per step
  const [newActionItemTexts, setNewActionItemTexts] = useState<Record<string, string>>({});

  // Inline editing state for an action item
  const [editingActionItem, setEditingActionItem] = useState<{ stepId: string; itemId: string; text: string } | null>(null);

  // Temporary highlight for newly added/dragged step
  const [highlightedStepId, setHighlightedStepId] = useState<string | null>(null);

  // Playbooks state loaded from localStorage
  const [playbooks, setPlaybooks] = useState<IncidentPlaybook[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      console.warn("Failed to load saved playbooks from localStorage");
    }
    return DEFAULT_PLAYBOOK_TEMPLATES;
  });

  // Current active playbook ID
  const [activePlaybookId, setActivePlaybookId] = useState<string>(() => {
    return playbooks[0]?.id || DEFAULT_PLAYBOOK_TEMPLATES[0].id;
  });

  // Active Playbook Object
  const currentPlaybook = useMemo(() => {
    return playbooks.find((p) => p.id === activePlaybookId) || playbooks[0] || DEFAULT_PLAYBOOK_TEMPLATES[0];
  }, [playbooks, activePlaybookId]);

  // Search & Filters for MITRE catalog
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedTacticFilter, setSelectedTacticFilter] = useState<string>("ALL");

  // Drag state
  const [isDragOverCanvas, setIsDragOverCanvas] = useState<boolean>(false);
  const [draggingStepIndex, setDraggingStepIndex] = useState<number | null>(null);
  const [dragOverStepIndex, setDragOverStepIndex] = useState<number | null>(null);

  // Simulation Runner State
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simStepIndex, setSimStepIndex] = useState<number>(-1);
  const [simLogs, setSimLogs] = useState<{ stepId: string; title: string; status: "running" | "success"; message: string }[]>([]);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  // Export / Import Modals
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [isMetadataEditing, setIsMetadataEditing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-save to localStorage whenever playbooks change
  const saveToStorage = (updatedPlaybooks: IncidentPlaybook[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlaybooks));
      setPlaybooks(updatedPlaybooks);
    } catch {
      toast.error("Lỗi Lưu Trữ", "Không thể ghi dữ liệu vào LocalStorage");
    }
  };

  // Filtered MITRE techniques
  const filteredTechniques = useMemo(() => {
    return MITRE_TECHNIQUES_CATALOG.filter((tech) => {
      const matchTactic = selectedTacticFilter === "ALL" || tech.tactic === selectedTacticFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        tech.id.toLowerCase().includes(q) ||
        tech.name.toLowerCase().includes(q) ||
        tech.tactic.toLowerCase().includes(q) ||
        tech.description.toLowerCase().includes(q);
      return matchTactic && matchQuery;
    });
  }, [searchQuery, selectedTacticFilter]);

  // Handlers for modifying the active playbook
  const updateCurrentPlaybook = (updater: (prev: IncidentPlaybook) => IncidentPlaybook) => {
    const updated = playbooks.map((p) => {
      if (p.id === currentPlaybook.id) {
        return { ...updater(p), updatedAt: Date.now() };
      }
      return p;
    });
    saveToStorage(updated);
  };

  // Add a technique as a new step into the playbook
  const addTechniqueToPlaybook = (technique: MitreTechnique, targetIndex?: number) => {
    const { actionItems, customNotes } = getTechniqueInitialActionItemsAndNotes(technique);
    const newStepId = `step-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

    const newStep: PlaybookStep = {
      id: newStepId,
      stepNumber: currentPlaybook.steps.length + 1,
      techniqueId: technique.id,
      techniqueName: technique.name,
      tactic: technique.tactic,
      phase: technique.recommendedPhase,
      actionTitle: `Ứng phó ${technique.name.split(":")[0]} (${technique.id})`,
      actionDescription: technique.suggestedAction,
      automationLevel: technique.automationLevel,
      estimatedMinutes: technique.defaultMinutes,
      assigneeRole: technique.automationLevel === "Automated" ? "SOC L1" : "SOC L2",
      commandScript: technique.scriptSnippet,
      conditionNotes: `Áp dụng ngay khi phát hiện dấu hiệu hành vi ${technique.id}.`,
      customNotes,
      actionItems
    };

    updateCurrentPlaybook((prev) => {
      const newSteps = [...prev.steps];
      if (typeof targetIndex === "number" && targetIndex >= 0 && targetIndex <= newSteps.length) {
        newSteps.splice(targetIndex, 0, newStep);
      } else {
        newSteps.push(newStep);
      }
      // Re-index step numbers
      const renumbered = newSteps.map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
      return { ...prev, steps: renumbered };
    });

    setHighlightedStepId(newStepId);
    setTimeout(() => setHighlightedStepId(null), 3000);

    toast.success("Đã Thêm Bước Mới", `Kỹ thuật ${technique.id} đã được thêm vào quy trình.`);
    addActivity({
      type: "build_playbook",
      category: "tool",
      title: "Thêm Kỹ Thuật Playbook",
      description: `Thêm bước ${technique.id} vào Playbook: ${currentPlaybook.title}`,
      metadata: { toolName: "Playbook Builder", badge: technique.id }
    });
  };

  // Add a custom Action Item to a specific step (supports batch-add via comma or newline)
  const handleAddActionItem = (stepId: string, itemText?: string) => {
    const textToAdd = (itemText !== undefined ? itemText : newActionItemTexts[stepId] || "").trim();
    if (!textToAdd) return;

    // Split by comma or newline if user typed multiple items
    const splitted = textToAdd.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
    if (splitted.length === 0) return;

    const newItems: PlaybookActionItem[] = splitted.map((text, idx) => ({
      id: `ai-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 4)}`,
      text,
      completed: false
    }));

    updateCurrentPlaybook((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => {
        if (s.id !== stepId) return s;
        const currentItems = s.actionItems || [];
        return {
          ...s,
          actionItems: [...currentItems, ...newItems]
        };
      })
    }));

    setNewActionItemTexts((prev) => ({ ...prev, [stepId]: "" }));
    toast.success("Đã Thêm Hạng Mục", `Đã thêm ${newItems.length} việc cần làm.`);
  };

  // Update text of an existing action item
  const handleSaveActionItemEdit = (stepId: string, itemId: string, newText: string) => {
    const trimmed = newText.trim();
    if (!trimmed) return;

    updateCurrentPlaybook((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          actionItems: (s.actionItems || []).map((ai) =>
            ai.id === itemId ? { ...ai, text: trimmed } : ai
          )
        };
      })
    }));

    setEditingActionItem(null);
    toast.success("Đã Cập Nhật", "Nội dung hạng mục hành động đã được lưu.");
  };

  // Toggle completed status of an Action Item
  const handleToggleActionItem = (stepId: string, itemId: string) => {
    updateCurrentPlaybook((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          actionItems: (s.actionItems || []).map((ai) =>
            ai.id === itemId ? { ...ai, completed: !ai.completed } : ai
          )
        };
      })
    }));
  };

  // Delete an Action Item
  const handleDeleteActionItem = (stepId: string, itemId: string) => {
    updateCurrentPlaybook((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => {
        if (s.id !== stepId) return s;
        return {
          ...s,
          actionItems: (s.actionItems || []).filter((ai) => ai.id !== itemId)
        };
      })
    }));
    toast.info("Đã Xóa", "Hạng mục hành động đã được gỡ bỏ.");
  };

  // Update Custom Notes for a step
  const handleUpdateCustomNotes = (stepId: string, notes: string) => {
    updateCurrentPlaybook((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.id === stepId ? { ...s, customNotes: notes } : s))
    }));
  };

  // Append a snippet into Custom Notes
  const handleAppendCustomNoteTemplate = (stepId: string, snippet: string) => {
    const step = currentPlaybook.steps.find((s) => s.id === stepId);
    const existing = step?.customNotes || "";
    const updated = existing ? `${existing}\n${snippet}` : snippet;
    handleUpdateCustomNotes(stepId, updated);
    toast.info("Đã Thêm Mẫu", "Đã chèn mẫu ghi chú vào ô phân tích.");
  };

  // Delete a step
  const deleteStep = (stepId: string) => {
    updateCurrentPlaybook((prev) => {
      const filtered = prev.steps.filter((s) => s.id !== stepId);
      const renumbered = filtered.map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
      return { ...prev, steps: renumbered };
    });
    toast.info("Đã Xóa Bước", "Bước ứng phó đã được gỡ bỏ khỏi quy trình.");
  };

  // Move step position
  const moveStep = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= currentPlaybook.steps.length) return;

    updateCurrentPlaybook((prev) => {
      const steps = [...prev.steps];
      const temp = steps[index];
      steps[index] = steps[targetIndex];
      steps[targetIndex] = temp;
      const renumbered = steps.map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
      return { ...prev, steps: renumbered };
    });
  };

  // Drag & drop handlers for techniques
  const handleTechniqueDragStart = (e: React.DragEvent, tech: MitreTechnique) => {
    e.dataTransfer.setData("application/json", JSON.stringify({ type: "technique", data: tech }));
    e.dataTransfer.effectAllowed = "copy";
  };

  const handleCanvasDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    if (!isDragOverCanvas) setIsDragOverCanvas(true);
  };

  const handleCanvasDragLeave = () => {
    setIsDragOverCanvas(false);
  };

  const handleCanvasDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOverCanvas(false);
    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (!rawData) return;
      const parsed = JSON.parse(rawData);
      if (parsed.type === "technique" && parsed.data) {
        addTechniqueToPlaybook(parsed.data);
      }
    } catch (err) {
      console.error("Drop error", err);
    }
  };

  // Reorder steps via internal drag-and-drop
  const handleStepDragStart = (e: React.DragEvent, index: number) => {
    setDraggingStepIndex(index);
    e.dataTransfer.setData("text/plain", index.toString());
    e.dataTransfer.effectAllowed = "move";
  };

  const handleStepDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (dragOverStepIndex !== index) {
      setDragOverStepIndex(index);
    }
  };

  const handleStepDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    setDragOverStepIndex(null);

    // Check if drop is a technique dragged from the MITRE catalog
    try {
      const rawData = e.dataTransfer.getData("application/json");
      if (rawData) {
        const parsed = JSON.parse(rawData);
        if (parsed.type === "technique" && parsed.data) {
          addTechniqueToPlaybook(parsed.data, dropIndex);
          return;
        }
      }
    } catch {
      // ignore
    }

    if (draggingStepIndex === null || draggingStepIndex === dropIndex) {
      setDraggingStepIndex(null);
      return;
    }

    updateCurrentPlaybook((prev) => {
      const steps = [...prev.steps];
      const draggedItem = steps.splice(draggingStepIndex, 1)[0];
      steps.splice(dropIndex, 0, draggedItem);
      const renumbered = steps.map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
      return { ...prev, steps: renumbered };
    });

    setDraggingStepIndex(null);
    toast.info("Đã Sắp Xếp Lại", `Chuyển bước ${draggingStepIndex + 1} sang vị trí ${dropIndex + 1}`);
  };

  // Create a brand new playbook
  const handleCreateNewPlaybook = () => {
    const newId = `playbook-${Date.now()}`;
    const newPlaybook: IncidentPlaybook = {
      id: newId,
      title: "Quy Trình Ứng Phó Tùy Chỉnh Mới",
      description: "Quy trình ứng phó sự cố an ninh mạng tùy chỉnh, dựa trên các kỹ thuật MITRE ATT&CK.",
      severity: "HIGH",
      category: "Custom",
      targetThreatActors: ["Custom APT", "Threat Group"],
      version: "1.0.0",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      tags: ["Incident Response", "Playbook", "MITRE"],
      steps: []
    };

    const updated = [newPlaybook, ...playbooks];
    saveToStorage(updated);
    setActivePlaybookId(newId);
    setIsMetadataEditing(true);
    toast.success("Tạo Quy Trình Mới", "Vui lòng đặt tên và kéo thả các kỹ thuật MITRE ATT&CK vào.");
    addActivity({
      type: "build_playbook",
      category: "tool",
      title: "Tạo Playbook Tác Chiến Mới",
      description: `Tạo mới Incident Response Playbook: ${newPlaybook.title}`,
      metadata: { toolName: "Playbook Builder", badge: "SOAR" }
    });
  };

  // Duplicate current playbook
  const handleDuplicatePlaybook = () => {
    const newId = `playbook-${Date.now()}`;
    const duplicated: IncidentPlaybook = {
      ...currentPlaybook,
      id: newId,
      title: `${currentPlaybook.title} (Bản sao)`,
      isTemplate: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const updated = [duplicated, ...playbooks];
    saveToStorage(updated);
    setActivePlaybookId(newId);
    toast.success("Đã Sao Chép", `Tạo bản sao: ${duplicated.title}`);
  };

  // Delete current playbook
  const handleDeletePlaybook = () => {
    if (playbooks.length <= 1) {
      toast.error("Không Thể Xóa", "Cần giữ lại ít nhất một quy trình trong hệ thống.");
      return;
    }
    const confirmed = window.confirm(`Bạn có chắc chắn muốn xóa quy trình "${currentPlaybook.title}"?`);
    if (!confirmed) return;

    const remaining = playbooks.filter((p) => p.id !== currentPlaybook.id);
    saveToStorage(remaining);
    setActivePlaybookId(remaining[0].id);
    toast.info("Đã Xóa Quy Trình", `Đã xóa quy trình khỏi bộ nhớ.`);
  };

  // Reset to default templates
  const handleResetToDefaults = () => {
    const confirmed = window.confirm("Khôi phục danh sách quy trình về các mẫu chuẩn mặc định?");
    if (!confirmed) return;
    saveToStorage(DEFAULT_PLAYBOOK_TEMPLATES);
    setActivePlaybookId(DEFAULT_PLAYBOOK_TEMPLATES[0].id);
    toast.success("Đã Khôi Phục", "Các mẫu quy trình chuẩn MITRE ATT&CK đã được nạp lại.");
  };

  // Export playbook as JSON
  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentPlaybook, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${currentPlaybook.title.replace(/[\s/\\:]+/g, "_")}_playbook.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Xuất Tệp JSON", "Đã tải xuống tệp cấu hình Playbook.");
  };

  // Export playbook as Markdown SOP Documentation
  const handleExportMarkdown = () => {
    let md = `# ${currentPlaybook.title}\n\n`;
    md += `**Mức độ nghiêm trọng:** ${currentPlaybook.severity} | **Phân loại:** ${currentPlaybook.category} | **Phiên bản:** ${currentPlaybook.version}\n\n`;
    md += `> ${currentPlaybook.description}\n\n`;
    md += `### Nhóm Tấn Công Mục Tiêu: ${currentPlaybook.targetThreatActors.join(", ")}\n`;
    md += `### Thẻ Nhận Diện: ${currentPlaybook.tags.map((t) => `#${t}`).join(" ")}\n\n`;
    md += `---\n\n## CÁC BƯỚC THỰC THI QUY TRÌNH (INCIDENT RESPONSE WORKFLOW)\n\n`;

    currentPlaybook.steps.forEach((step, idx) => {
      md += `### Bước ${idx + 1}: ${step.actionTitle}\n`;
      md += `- **Kỹ thuật MITRE ATT&CK:** [${step.techniqueId}] ${step.techniqueName} (${step.tactic})\n`;
      md += `- **Giai đoạn IR (NIST SP 800-61):** ${step.phase}\n`;
      md += `- **Mức độ tự động hóa:** ${step.automationLevel}\n`;
      md += `- **Thời gian phản ứng dự kiến (SLA):** ${step.estimatedMinutes} phút\n`;
      md += `- **Phân công trách nhiệm:** ${step.assigneeRole}\n`;
      md += `- **Mô tả hành động:** ${step.actionDescription}\n`;
      if (step.conditionNotes) {
        md += `- **Điều kiện kích hoạt:** ${step.conditionNotes}\n`;
      }
      if (step.customNotes) {
        md += `- **Ghi chú phân tích & chỉ dẫn tác chiến:** ${step.customNotes}\n`;
      }
      if (step.actionItems && step.actionItems.length > 0) {
        md += `- **Danh mục hành động (Action Items Checklist):**\n`;
        step.actionItems.forEach((ai) => {
          md += `  - [${ai.completed ? "x" : " "}] ${ai.text}\n`;
        });
      }
      if (step.commandScript) {
        md += `\n\`\`\`powershell\n${step.commandScript}\n\`\`\`\n`;
      }
      md += `\n---\n\n`;
    });

    const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${currentPlaybook.title.replace(/[\s/\\:]+/g, "_")}_SOP.md`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    toast.success("Xuất Markdown SOP", "Đã tạo tài liệu quy trình tác chiến chuyên nghiệp.");
  };

  // Import JSON Playbook
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);

        // Validate basic structure
        if (!parsed.title || !Array.isArray(parsed.steps)) {
          toast.error("Tệp Không Hợp Lệ", "Cấu trúc file JSON Playbook không đúng định dạng.");
          return;
        }

        const importedPlaybook: IncidentPlaybook = {
          ...parsed,
          id: `imported-${Date.now()}`,
          isTemplate: false,
          updatedAt: Date.now()
        };

        const updated = [importedPlaybook, ...playbooks];
        saveToStorage(updated);
        setActivePlaybookId(importedPlaybook.id);
        toast.success("Nhập Thành Công", `Đã nhập quy trình "${importedPlaybook.title}".`);
      } catch (err) {
        toast.error("Lỗi Đọc Tệp", "Không thể phân tích dữ liệu JSON từ tệp tải lên.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Calculate playbook metrics
  const metrics = useMemo(() => {
    const totalSteps = currentPlaybook.steps.length;
    const totalMinutes = currentPlaybook.steps.reduce((sum, s) => sum + (s.estimatedMinutes || 0), 0);
    const automatedSteps = currentPlaybook.steps.filter((s) => s.automationLevel === "Automated").length;
    const automationRate = totalSteps > 0 ? Math.round((automatedSteps / totalSteps) * 100) : 0;

    const tacticsCovered = new Set(currentPlaybook.steps.map((s) => s.tactic));
    const phasesCovered = new Set(currentPlaybook.steps.map((s) => s.phase));

    const totalActionItems = currentPlaybook.steps.reduce(
      (sum, s) => sum + (s.actionItems?.length || 0),
      0
    );
    const completedActionItems = currentPlaybook.steps.reduce(
      (sum, s) => sum + (s.actionItems?.filter((ai) => ai.completed).length || 0),
      0
    );

    return {
      totalSteps,
      totalMinutes,
      automatedSteps,
      automationRate,
      tacticsCount: tacticsCovered.size,
      phasesCount: phasesCovered.size,
      totalActionItems,
      completedActionItems
    };
  }, [currentPlaybook]);

  // Simulation Runner
  const startSimulation = () => {
    if (currentPlaybook.steps.length === 0) {
      toast.warning("Quy Trình Trống", "Vui lòng thêm ít nhất một bước trước khi chạy mô phỏng.");
      return;
    }

    setIsSimulating(true);
    setSimStepIndex(0);
    setSimLogs([]);

    toast.info("Bắt Đầu Mô Phỏng", `Đang kích hoạt chu trình thử nghiệm "${currentPlaybook.title}"`);
    addActivity({
      type: "simulate_playbook",
      category: "tool",
      title: "Chạy Mô Phỏng Playbook",
      description: `Bắt đầu mô phỏng phản ứng Playbook: ${currentPlaybook.title}`,
      metadata: { toolName: "Playbook Builder", badge: "SIMULATION" }
    });

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < currentPlaybook.steps.length) {
        const step = currentPlaybook.steps[currentIdx];
        setSimStepIndex(currentIdx);

        const actionTotal = step.actionItems?.length || 0;
        const actionDone = step.actionItems?.filter((ai) => ai.completed).length || 0;
        const actionSummary = actionTotal > 0 ? ` (Đã hoàn tất ${actionDone}/${actionTotal} việc cần làm)` : "";
        const noteSummary = step.customNotes ? ` - Ghi chú: "${step.customNotes.slice(0, 45)}${step.customNotes.length > 45 ? "..." : ""}"` : "";

        setSimLogs((prev) => [
          ...prev,
          {
            stepId: step.id,
            title: `Bước ${currentIdx + 1}: ${step.actionTitle}`,
            status: "success",
            message: `[${step.automationLevel}] Thực thi thành công cho kỹ thuật ${step.techniqueId}. Phân công: ${step.assigneeRole} - SLA: ${step.estimatedMinutes}m${actionSummary}${noteSummary}`
          }
        ]);
        currentIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          setIsSimulating(false);
          toast.success("Mô Phỏng Hoàn Tất", `Quy trình đã hoàn thành xuất sắc toàn bộ ${currentPlaybook.steps.length} bước!`);
        }, 1200);
      }
    }, 1400);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCodeId(id);
    toast.success("Đã Sao Chép", "Đoạn lệnh kịch bản đã được lưu vào khay nhớ tạm.");
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  // Helper for phase color
  const getPhaseBadge = (phase: IncidentPhase) => {
    switch (phase) {
      case "Preparation":
        return { label: "1. Chuẩn bị", color: "bg-blue-500/20 text-blue-300 border-blue-500/40" };
      case "Detection":
        return { label: "2. Phát hiện", color: "bg-amber-500/20 text-amber-300 border-amber-500/40" };
      case "Containment":
        return { label: "3. Ngăn chặn", color: "bg-rose-500/20 text-rose-300 border-rose-500/40" };
      case "Eradication":
        return { label: "4. Diệt trừ", color: "bg-orange-500/20 text-orange-300 border-orange-500/40" };
      case "Recovery":
        return { label: "5. Khôi phục", color: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40" };
      case "LessonsLearned":
        return { label: "6. Rút kinh nghiệm", color: "bg-violet-500/20 text-violet-300 border-violet-500/40" };
      default:
        return { label: phase, color: "bg-slate-700 text-slate-300 border-slate-600" };
    }
  };

  return (
    <div id="playbook-builder-tool" className="space-y-5 animate-in fade-in duration-300">
      {/* Hidden file input for JSON import */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleImportJSON}
        accept=".json"
        className="hidden"
      />

      {/* TOOL HEADER & PLAYBOOK SELECTOR */}
      <div className="bg-slate-900/95 border border-slate-800/90 rounded-2xl p-4 sm:p-5 shadow-xl backdrop-blur-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-400">
                <Layers className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                Trình Xây Dựng Quy Trình Tác Chiến (Playbook Builder)
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  MITRE ATT&CK Matrix
                </span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-400">
              Kéo thả các kỹ thuật MITRE ATT&CK để thiết kế kịch bản ứng phó sự cố (Incident Response Workflow), tùy chỉnh lệnh SOAR và lưu trữ an toàn trong Local Storage.
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleCreateNewPlaybook}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-950/60 transition-all cursor-pointer"
              title="Tạo quy trình ứng cứu mới"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo Mới</span>
            </button>

            <button
              onClick={startSimulation}
              disabled={isSimulating || currentPlaybook.steps.length === 0}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isSimulating
                  ? "bg-amber-600 text-white animate-pulse"
                  : currentPlaybook.steps.length === 0
                  ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-950/50"
              }`}
              title="Chạy mô phỏng thử nghiệm quy trình từng bước"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{isSimulating ? "Đang Mô Phỏng..." : "Chạy Thử Nghiệm"}</span>
            </button>

            <button
              onClick={handleExportJSON}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              title="Xuất tệp cấu hình JSON"
            >
              <FileJson className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden sm:inline">Xuất JSON</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              title="Xuất tài liệu SOP Markdown"
            >
              <FileText className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden sm:inline">Xuất SOP</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer"
              title="Nhập quy trình từ tệp JSON đã có"
            >
              <Upload className="w-3.5 h-3.5 text-teal-400" />
              <span className="hidden sm:inline">Nhập</span>
            </button>

            <button
              onClick={handleResetToDefaults}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer"
              title="Khôi phục các quy trình mẫu chuẩn mặc định"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Playbook Selection & Metadata Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <span className="text-xs font-semibold text-slate-400 shrink-0">Chọn Quy Trình:</span>
            <select
              value={activePlaybookId}
              onChange={(e) => setActivePlaybookId(e.target.value)}
              className="bg-slate-950 border border-slate-700 text-white text-xs font-medium rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 max-w-full sm:max-w-md"
            >
              {playbooks.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title} {p.isTemplate ? "★ [Mẫu chuẩn]" : "• [Tùy chỉnh]"} ({p.steps.length} bước)
                </option>
              ))}
            </select>

            <button
              onClick={() => setIsMetadataEditing(!isMetadataEditing)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 font-medium flex items-center gap-1 shrink-0"
            >
              <span>{isMetadataEditing ? "Đóng Sửa" : "Chi Tiết"}</span>
            </button>
          </div>

          {/* Action duplicates / delete */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              onClick={handleDuplicatePlaybook}
              className="text-xs text-slate-400 hover:text-slate-200 px-2.5 py-1 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Nhân bản</span>
            </button>
            <button
              onClick={handleDeletePlaybook}
              className="text-xs text-rose-400 hover:text-rose-300 px-2.5 py-1 rounded-lg hover:bg-rose-950/40 border border-transparent hover:border-rose-900/50 transition-all flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa</span>
            </button>
          </div>
        </div>

        {/* Metadata Editor Accordion */}
        {isMetadataEditing && (
          <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-indigo-500/20 space-y-3 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Tên Quy Trình</label>
                <input
                  type="text"
                  value={currentPlaybook.title}
                  onChange={(e) => updateCurrentPlaybook((prev) => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Mức Độ Nghiêm Trọng</label>
                <select
                  value={currentPlaybook.severity}
                  onChange={(e) => updateCurrentPlaybook((prev) => ({ ...prev, severity: e.target.value as any }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="CRITICAL">CRITICAL (Khẩn cấp)</option>
                  <option value="HIGH">HIGH (Nghiêm trọng)</option>
                  <option value="MEDIUM">MEDIUM (Trung bình)</option>
                  <option value="LOW">LOW (Thấp)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Phân Loại Sự Cố</label>
                <select
                  value={currentPlaybook.category}
                  onChange={(e) => updateCurrentPlaybook((prev) => ({ ...prev, category: e.target.value as any }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none"
                >
                  <option value="Ransomware">Ransomware</option>
                  <option value="Credential Theft">Credential Theft (LSASS/NTLM)</option>
                  <option value="Web Intrusion">Web Intrusion (SQLi/RCE)</option>
                  <option value="Phishing & C2">Phishing & C2 Beaconing</option>
                  <option value="Data Exfiltration">Data Exfiltration</option>
                  <option value="Custom">Custom (Tùy chỉnh)</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-slate-400 block mb-1">Phiên Bản Quy Trình</label>
                <input
                  type="text"
                  value={currentPlaybook.version}
                  onChange={(e) => updateCurrentPlaybook((prev) => ({ ...prev, version: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-400 block mb-1">Mô Tả Chiến Thuật & Phạm Vi Ứng Phó</label>
              <textarea
                rows={2}
                value={currentPlaybook.description}
                onChange={(e) => updateCurrentPlaybook((prev) => ({ ...prev, description: e.target.value }))}
                className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg p-2 focus:border-indigo-500 focus:outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* METRICS STRIP */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-3 border-t border-slate-800/80">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Tổng Số Bước</span>
            <span className="text-lg font-bold text-white font-mono">{metrics.totalSteps}</span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Tổng SLA Phản Ứng</span>
            <span className="text-lg font-bold text-amber-400 font-mono flex items-center justify-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {metrics.totalMinutes} phút
            </span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Mức Tự Động Hóa (SOAR)</span>
            <span className="text-lg font-bold text-emerald-400 font-mono flex items-center justify-center gap-1">
              <Zap className="w-3.5 h-3.5" />
              {metrics.automationRate}%
            </span>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-2.5 text-center">
            <span className="text-[11px] text-slate-400 block font-medium">Bao Phủ Chiến Thuật</span>
            <span className="text-lg font-bold text-indigo-400 font-mono">
              {metrics.tacticsCount} Tactics
            </span>
          </div>
        </div>
      </div>

      {/* SIMULATION REAL-TIME LOG OVERLAY */}
      {isSimulating && (
        <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-top-4 duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                CHẠY MÔ PHỎNG SOAR RUNBOOK: {currentPlaybook.title}
              </h3>
            </div>
            <span className="text-xs text-emerald-400 font-mono">
              Đang thực thi bước {simStepIndex + 1} / {currentPlaybook.steps.length}
            </span>
          </div>

          <div className="mt-3 space-y-2 max-h-48 overflow-y-auto font-mono text-xs pr-1">
            {simLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2 text-slate-300 bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <span className="text-emerald-300 font-semibold">{log.title}: </span>
                  <span className="text-slate-300">{log.message}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MAIN DUAL-PANE WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT PANE: MITRE ATT&CK TECHNIQUES CATALOG (4 cols on lg, 5 on xl) */}
        <div className="lg:col-span-5 xl:col-span-4 bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 flex flex-col max-h-[850px] shadow-lg">
          <div className="pb-3 border-b border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Thư Viện MITRE ATT&CK</h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {filteredTechniques.length} kỹ thuật
              </span>
            </div>

            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm mã TTP (vd: T1059), tên, mô tả..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-white text-xs rounded-xl pl-8 pr-3 py-2 focus:outline-none focus:border-indigo-500 placeholder:text-slate-500"
              />
            </div>

            {/* Tactics Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
              <button
                onClick={() => setSelectedTacticFilter("ALL")}
                className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedTacticFilter === "ALL"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                Tất cả ({MITRE_TECHNIQUES_CATALOG.length})
              </button>
              {MITRE_TACTICS_LIST.map((tac) => (
                <button
                  key={tac.name}
                  onClick={() => setSelectedTacticFilter(tac.name)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedTacticFilter === tac.name
                      ? `${tac.bgColor} ${tac.color} border font-bold`
                      : "bg-slate-800/80 text-slate-400 hover:text-white"
                  }`}
                >
                  {tac.name}
                </button>
              ))}
            </div>

            <div className="p-2 rounded-lg bg-indigo-950/30 border border-indigo-500/20 text-[11px] text-indigo-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <span>Kéo thả thẻ vào khung quy trình bên phải hoặc bấm dấu (+) để thêm.</span>
            </div>
          </div>

          {/* Techniques list (Scrollable) */}
          <div className="overflow-y-auto space-y-2.5 mt-3 pr-1 flex-1">
            {filteredTechniques.map((tech) => {
              const tacticInfo = MITRE_TACTICS_LIST.find((t) => t.name === tech.tactic);
              return (
                <div
                  key={tech.id}
                  draggable
                  onDragStart={(e) => handleTechniqueDragStart(e, tech)}
                  className="bg-slate-950/70 hover:bg-slate-950 border border-slate-800 hover:border-indigo-500/50 rounded-xl p-3 cursor-grab active:cursor-grabbing transition-all group shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-3.5 h-3.5 text-slate-600 group-hover:text-slate-400 shrink-0" />
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-900 border border-slate-700 text-indigo-400">
                        {tech.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${tacticInfo?.bgColor || "bg-slate-800"} ${tacticInfo?.color || "text-slate-300"}`}
                      >
                        {tech.tactic}
                      </span>
                      <button
                        onClick={() => addTechniqueToPlaybook(tech)}
                        className="p-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-400 hover:text-white transition-colors ml-1 cursor-pointer"
                        title="Thêm nhanh vào quy trình"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h4 className="text-xs font-semibold text-white mt-1.5 group-hover:text-indigo-300 transition-colors">
                    {tech.name}
                  </h4>

                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {tech.description}
                  </p>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3" /> ~{tech.defaultMinutes}m
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Bot className="w-3 h-3" /> {tech.automationLevel}
                    </span>
                    <a
                      href={tech.mitreUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-400 hover:text-indigo-400 flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <span>MITRE</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  </div>
                </div>
              );
            })}

            {filteredTechniques.length === 0 && (
              <div className="text-center py-8 text-slate-500 text-xs">
                Không tìm thấy kỹ thuật phù hợp với từ khóa "{searchQuery}".
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANE: WORKFLOW BUILDER CANVAS & SEQUENCE (7 cols on lg, 8 on xl) */}
        <div
          onDragOver={handleCanvasDragOver}
          onDragLeave={handleCanvasDragLeave}
          onDrop={handleCanvasDrop}
          className={`lg:col-span-7 xl:col-span-8 bg-slate-900/90 border rounded-2xl p-4 sm:p-5 flex flex-col min-h-[500px] transition-all duration-200 shadow-xl ${
            isDragOverCanvas
              ? "border-indigo-400 ring-4 ring-indigo-500/20 bg-indigo-950/20"
              : "border-slate-800/90"
          }`}
        >
          {/* Canvas header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
                <Play className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  Luồng Tác Chiến: {currentPlaybook.title}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {currentPlaybook.steps.length} bước phản ứng • Trạng thái lưu: Tự động (Local Storage)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {metrics.totalActionItems > 0 && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-500/30 text-indigo-300 flex items-center gap-1">
                  <ListChecks className="w-3 h-3 text-indigo-400" />
                  {metrics.completedActionItems}/{metrics.totalActionItems} Việc đã làm
                </span>
              )}
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                SLA: {metrics.totalMinutes} phút
              </span>
            </div>
          </div>

          {/* Workflow Steps List */}
          <div className="space-y-4 flex-1">
            {currentPlaybook.steps.map((step, index) => {
              const tacticInfo = MITRE_TACTICS_LIST.find((t) => t.name === step.tactic);
              const phaseBadge = getPhaseBadge(step.phase);
              const isBeingDragged = draggingStepIndex === index;
              const isDragTarget = dragOverStepIndex === index;
              const isNewlyAdded = highlightedStepId === step.id;

              return (
                <div
                  key={step.id}
                  id={`playbook-step-${step.id}`}
                  draggable
                  onDragStart={(e) => handleStepDragStart(e, index)}
                  onDragOver={(e) => handleStepDragOver(e, index)}
                  onDrop={(e) => handleStepDrop(e, index)}
                  className={`bg-slate-950/80 border rounded-xl p-4 transition-all relative ${
                    isBeingDragged
                      ? "opacity-40 border-dashed border-indigo-400"
                      : isDragTarget
                      ? "border-indigo-400 shadow-lg shadow-indigo-950/50 scale-[1.01]"
                      : isNewlyAdded
                      ? "border-emerald-500 ring-2 ring-emerald-500/40 shadow-xl shadow-emerald-950/40"
                      : "border-slate-800/90 hover:border-slate-700"
                  }`}
                >
                  {/* Step Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-900">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="cursor-grab active:cursor-grabbing p-1 text-slate-500 hover:text-slate-300">
                        <GripVertical className="w-4 h-4" />
                      </div>

                      <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-mono text-xs font-bold flex items-center justify-center shadow-sm">
                        {step.stepNumber}
                      </span>

                      <span className="text-xs font-mono font-bold text-indigo-400 px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-500/30">
                        {step.techniqueId}
                      </span>

                      <span className="text-xs font-semibold text-slate-200">
                        {step.techniqueName}
                      </span>

                      {/* Summary Badges for Action Items & Notes */}
                      {step.actionItems && step.actionItems.length > 0 && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 flex items-center gap-1">
                          <CheckSquare className="w-3 h-3 text-emerald-400" />
                          {step.actionItems.filter((a) => a.completed).length}/{step.actionItems.length} Việc
                        </span>
                      )}

                      {step.customNotes && step.customNotes.trim() && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-300 flex items-center gap-1">
                          <StickyNote className="w-3 h-3 text-amber-400" />
                          Có ghi chú
                        </span>
                      )}
                    </div>

                    {/* Step Reorder & Action buttons */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => moveStep(index, "up")}
                        disabled={index === 0}
                        className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Di chuyển lên"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => moveStep(index, "down")}
                        disabled={index === currentPlaybook.steps.length - 1}
                        className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        title="Di chuyển xuống"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => deleteStep(step.id)}
                        className="p-1 rounded bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 hover:text-rose-200 transition-colors ml-1"
                        title="Xóa bước này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Step Configuration Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
                    {/* Phase Selector */}
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Giai Đoạn Sự Cố (NIST SP 800-61)
                      </label>
                      <select
                        value={step.phase}
                        onChange={(e) => {
                          const val = e.target.value as IncidentPhase;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, phase: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Preparation">1. Chuẩn Bị (Preparation)</option>
                        <option value="Detection">2. Phát Hiện (Detection & Analysis)</option>
                        <option value="Containment">3. Ngăn Chặn (Containment)</option>
                        <option value="Eradication">4. Diệt Trừ (Eradication)</option>
                        <option value="Recovery">5. Khôi Phục (Recovery)</option>
                        <option value="LessonsLearned">6. Rút Kinh Nghiệm (Post-Incident)</option>
                      </select>
                    </div>

                    {/* Automation Level */}
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Cấp Độ Tự Động Hóa
                      </label>
                      <select
                        value={step.automationLevel}
                        onChange={(e) => {
                          const val = e.target.value as AutomationLevel;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, automationLevel: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="Automated">Tự Động (SOAR Action)</option>
                        <option value="Semi-Automated">Bán Tự Động (Cần duyệt)</option>
                        <option value="Manual">Thủ Công (Analyst Manual)</option>
                      </select>
                    </div>

                    {/* Assignee Role */}
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Vai Trò Thực Hiện
                      </label>
                      <select
                        value={step.assigneeRole}
                        onChange={(e) => {
                          const val = e.target.value as any;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, assigneeRole: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500"
                      >
                        <option value="SOC L1">SOC L1 (Triage)</option>
                        <option value="SOC L2">SOC L2 (Investigator)</option>
                        <option value="Incident Commander">Incident Commander</option>
                        <option value="DFIR Specialist">DFIR Specialist</option>
                        <option value="Cloud Engineer">Cloud Engineer</option>
                        <option value="SysAdmin">SysAdmin</option>
                      </select>
                    </div>

                    {/* Estimated SLA */}
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Thời Gian Phản Ứng (Phút)
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={480}
                        value={step.estimatedMinutes}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 5;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, estimatedMinutes: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-indigo-500 font-mono"
                      />
                    </div>
                  </div>

                  {/* Action Title & Description */}
                  <div className="mt-3 space-y-2">
                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Tiêu Đề Hành Động
                      </label>
                      <input
                        type="text"
                        value={step.actionTitle}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, actionTitle: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 font-medium"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-semibold text-slate-400 block mb-1">
                        Nội Dung Xử Lý & Khuyến Nghị
                      </label>
                      <textarea
                        rows={2}
                        value={step.actionDescription}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCurrentPlaybook((prev) => ({
                            ...prev,
                            steps: prev.steps.map((s) => (s.id === step.id ? { ...s, actionDescription: val } : s))
                          }));
                        }}
                        className="w-full bg-slate-900 border border-slate-700 text-white text-xs rounded-lg p-2 focus:outline-none focus:border-indigo-500 resize-none"
                      />
                    </div>
                  </div>

                  {/* Remediation / SOAR Automation Script Snippet */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[10px] font-semibold text-emerald-400 flex items-center gap-1">
                        <Code className="w-3 h-3" />
                        Lệnh Tự Động Hóa / Kịch Bản Xử Lý (PowerShell / Bash / CLI)
                      </label>
                      <button
                        onClick={() => copyToClipboard(step.commandScript, step.id)}
                        className="text-[10px] text-slate-400 hover:text-slate-200 flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        {copiedCodeId === step.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Đã sao chép</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Sao chép lệnh</span>
                          </>
                        )}
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={step.commandScript}
                      onChange={(e) => {
                        const val = e.target.value;
                        updateCurrentPlaybook((prev) => ({
                          ...prev,
                          steps: prev.steps.map((s) => (s.id === step.id ? { ...s, commandScript: val } : s))
                        }));
                      }}
                      className="w-full bg-slate-950 font-mono text-[11px] text-emerald-300 border border-slate-800 rounded-lg p-2 focus:outline-none focus:border-emerald-500 resize-y"
                    />
                  </div>

                  {/* ACTION ITEMS CHECKLIST (Hạng Mục Hành Động / Sub-Tasks) */}
                  <div className="mt-3.5 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                        <ListChecks className="w-4 h-4 text-indigo-400" />
                        <span>Hạng Mục Hành Động (Action Items / Sub-Tasks)</span>
                      </div>

                      {step.actionItems && step.actionItems.length > 0 && (
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="text-slate-400 font-mono">
                            {step.actionItems.filter((ai) => ai.completed).length}/{step.actionItems.length} hoàn thành
                          </span>
                          <div className="w-16 bg-slate-800 rounded-full h-1.5 overflow-hidden">
                            <div
                              className="bg-emerald-500 h-1.5 transition-all duration-300"
                              style={{
                                width: `${Math.round(
                                  (step.actionItems.filter((ai) => ai.completed).length / step.actionItems.length) * 100
                                )}%`
                              }}
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Items List */}
                    {step.actionItems && step.actionItems.length > 0 ? (
                      <div className="space-y-1.5">
                        {step.actionItems.map((ai) => {
                          const isEditingThis = editingActionItem?.stepId === step.id && editingActionItem?.itemId === ai.id;

                          return (
                            <div
                              key={ai.id}
                              className={`flex items-start justify-between gap-2 p-2 rounded-lg text-xs transition-colors group ${
                                ai.completed
                                  ? "bg-slate-950/40 text-slate-500 border border-slate-900"
                                  : "bg-slate-950/80 text-slate-200 border border-slate-800/80 hover:border-slate-700"
                              }`}
                            >
                              {isEditingThis ? (
                                <div className="flex items-center gap-1.5 flex-1">
                                  <input
                                    type="text"
                                    value={editingActionItem.text}
                                    onChange={(e) =>
                                      setEditingActionItem((prev) => prev ? { ...prev, text: e.target.value } : null)
                                    }
                                    onKeyDown={(e) => {
                                      if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleSaveActionItemEdit(step.id, ai.id, editingActionItem.text);
                                      } else if (e.key === "Escape") {
                                        setEditingActionItem(null);
                                      }
                                    }}
                                    autoFocus
                                    className="flex-1 bg-slate-900 text-white border border-indigo-500 rounded px-2 py-1 text-xs focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSaveActionItemEdit(step.id, ai.id, editingActionItem.text)}
                                    className="p-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                                    title="Lưu (Enter)"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingActionItem(null)}
                                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer"
                                    title="Hủy (Esc)"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleActionItem(step.id, ai.id)}
                                    className="flex items-start gap-2 flex-1 text-left cursor-pointer"
                                  >
                                    <div className="mt-0.5 shrink-0">
                                      {ai.completed ? (
                                        <CheckSquare className="w-3.5 h-3.5 text-emerald-400" />
                                      ) : (
                                        <Square className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300" />
                                      )}
                                    </div>
                                    <span className={ai.completed ? "line-through text-slate-500" : "text-slate-200"}>
                                      {ai.text}
                                    </span>
                                  </button>

                                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => setEditingActionItem({ stepId: step.id, itemId: ai.id, text: ai.text })}
                                      className="p-1 text-slate-500 hover:text-indigo-300 cursor-pointer transition-colors"
                                      title="Chỉnh sửa nội dung"
                                    >
                                      <Edit2 className="w-3 h-3" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteActionItem(step.id, ai.id)}
                                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer transition-colors"
                                      title="Xóa việc này"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-[11px] text-slate-500 italic py-1">
                        Chưa có hạng mục hành động nào. Thêm các việc cần làm cụ thể dưới đây:
                      </div>
                    )}

                    {/* Input for adding new Action Item */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        placeholder="Nhập việc cần làm cho bước này (hỗ trợ nhập nhiều việc cách nhau bằng dấu phẩy)..."
                        value={newActionItemTexts[step.id] || ""}
                        onChange={(e) =>
                          setNewActionItemTexts((prev) => ({
                            ...prev,
                            [step.id]: e.target.value
                          }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddActionItem(step.id);
                          }
                        }}
                        className="flex-1 bg-slate-950 border border-slate-800 text-white text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-indigo-500 placeholder:text-slate-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddActionItem(step.id)}
                        disabled={!newActionItemTexts[step.id]?.trim()}
                        className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 disabled:cursor-not-allowed text-white text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors shadow-sm shrink-0"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm</span>
                      </button>
                    </div>

                    {/* Quick Presets for Action Items */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5 scrollbar-thin">
                      <span className="text-[10px] text-slate-500 whitespace-nowrap">Gợi ý nhanh:</span>
                      {ACTION_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleAddActionItem(step.id, preset)}
                          className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-indigo-200 border border-slate-700 whitespace-nowrap cursor-pointer transition-colors"
                        >
                          + {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* CUSTOM ANALYST NOTES & EVIDENCE POINTERS (Ghi Chú Phân Tích & Chỉ Dẫn Tùy Chỉnh) */}
                  <div className="mt-3 bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                        <StickyNote className="w-3.5 h-3.5 text-amber-400" />
                        Ghi Chú Phân Tích & Chỉ Dẫn Tác Chiến (Custom Notes)
                      </label>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500">
                        <span>{step.customNotes ? `${step.customNotes.length} ký tự` : "Trống"}</span>
                        <span className="text-emerald-400 flex items-center gap-0.5 font-medium">
                          <CheckCheck className="w-3 h-3" /> Tự động lưu
                        </span>
                      </div>
                    </div>

                    {/* Quick Template Action Chips for Custom Notes */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                      <span className="text-[10px] text-slate-500 whitespace-nowrap">Chèn mẫu nhanh:</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleAppendCustomNoteTemplate(
                            step.id,
                            "[BẰNG CHỨNG IOC]: File SHA256: ... | IP Nguồn: ... | EventID: ..."
                          )
                        }
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-500/30 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        📋 + Bằng chứng IOC
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAppendCustomNoteTemplate(
                            step.id,
                            "[CÔ LẬP KHẨN]: Ngắt kết nối mạng Ethernet, cô lập VLAN, thu hồi Token ngay."
                          )
                        }
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        ⚡ + Chỉ dẫn cô lập
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAppendCustomNoteTemplate(
                            step.id,
                            `[TICKET SỰ CỐ]: IR-${Date.now().toString().slice(-4)} | Người phụ trách: SOC Analyst | SLA: 15m`
                          )
                        }
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-blue-950/40 hover:bg-blue-900/60 text-blue-300 border border-blue-500/30 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        🎫 + Mã Ticket
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAppendCustomNoteTemplate(
                            step.id,
                            "[BÀN GIAO CA]: Đã hoàn thành bước này; ca tiếp theo theo dõi kết quả quét log EDR."
                          )
                        }
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-500/30 whitespace-nowrap cursor-pointer transition-colors"
                      >
                        🔄 + Bàn giao ca
                      </button>
                    </div>

                    <textarea
                      rows={2}
                      value={step.customNotes || ""}
                      onChange={(e) => handleUpdateCustomNotes(step.id, e.target.value)}
                      placeholder="Nhập ghi chú tùy biến, chỉ dẫn tác chiến cho đội phản ứng, mã vé sự cố (Jira/ServiceNow ticket), IOC phát hiện, hoặc bằng chứng cần lưu ý tại bước này..."
                      className="w-full bg-slate-950 text-slate-200 text-xs border border-slate-800 rounded-lg p-2.5 focus:outline-none focus:border-amber-500/80 placeholder:text-slate-600 resize-y leading-relaxed font-mono"
                    />
                  </div>
                </div>
              );
            })}

            {/* Empty State / Dropzone Invitation */}
            {currentPlaybook.steps.length === 0 && (
              <div className="border-2 border-dashed border-slate-700/80 rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center text-slate-400 my-auto">
                <div className="p-4 rounded-2xl bg-indigo-500/10 text-indigo-400 mb-3 border border-indigo-500/20">
                  <Layers className="w-8 h-8 animate-pulse" />
                </div>
                <h4 className="text-base font-bold text-white mb-1">
                  Khung Quy Trình Đang Trống
                </h4>
                <p className="text-xs text-slate-400 max-w-md leading-relaxed mb-4">
                  Hãy kéo thả các kỹ thuật MITRE ATT&CK từ danh mục bên trái vào đây để xây dựng các bước phản ứng sự cố tuần tự.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => addTechniqueToPlaybook(MITRE_TECHNIQUES_CATALOG[0])}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm Kỹ Thuật Đầu Tiên (T1566)</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Add Bottom Bar */}
          {currentPlaybook.steps.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Mọi thay đổi đều được lưu tự động vào Local Storage
              </span>

              <button
                onClick={() => {
                  toast.success("Đã Lưu Playbook", "Dữ liệu quy trình đã được đồng bộ an toàn trong trình duyệt.");
                  addActivity({
                    type: "build_playbook",
                    category: "tool",
                    title: "Lưu Playbook Tác Chiến",
                    description: `Lưu thủ công Playbook: ${currentPlaybook.title}`,
                    metadata: { toolName: "Playbook Builder", badge: "SAVED" }
                  });
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-emerald-400" />
                <span>Lưu Ngay</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
