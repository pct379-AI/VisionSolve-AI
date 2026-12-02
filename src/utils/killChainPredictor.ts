import { killChainMatrix } from "../data/killChainData";

export interface TacticProbabilityItem {
  stepNumber: number;
  tacticName: string;
  tacticCode: string;
  probability: number;
  reason: string;
  isTop: boolean;
  color: string;
}

export interface PredictiveRecommendation {
  predictedStepNumber: number;
  recommendedTactic: {
    name: string;
    code: string;
    description: string;
    badgeColor: string;
    bgBadge: string;
  };
  probability: number;
  confidenceLevel: "VERY_HIGH" | "HIGH" | "MEDIUM";
  threatForecast: string;
  operationalRationale: string;
  recommendedAction: string;
  targetChallengeId: number;
  targetChallengeTitle: string;
  targetRole: "Red" | "Blue" | "Both";
  distribution: TacticProbabilityItem[];
  detectionGapNotice?: string;
}

const STEP_TACTIC_META: Record<
  number,
  {
    name: string;
    code: string;
    description: string;
    color: string;
    badgeColor: string;
    bgBadge: string;
    forecast: string;
  }
> = {
  1: {
    name: "Initial Access",
    code: "TA0001",
    description: "Kỹ thuật xâm nhập và thâm nhập ban đầu vào mạng mục tiêu thông qua vét cạn thông tin xác thực.",
    color: "#38bdf8",
    badgeColor: "text-sky-400 border-sky-500/40",
    bgBadge: "bg-sky-500/10",
    forecast: "Kẻ tấn công đang rà quét cổng công khai và thực hiện Password Spraying / Brute-force vào tài khoản johndoe."
  },
  2: {
    name: "Privilege Escalation",
    code: "TA0004",
    description: "Khai thác lỗ hổng kiểm soát truy cập (IDOR) và thao túng Cookie để nâng quyền quản trị viên.",
    color: "#fbbf24",
    badgeColor: "text-amber-400 border-amber-500/40",
    bgBadge: "bg-amber-500/10",
    forecast: "Sau khi có phiên đăng nhập người dùng thấp quyền, đối thủ ngay lập tức thao túng IDOR để tiếp cận tài liệu nhạy cảm."
  },
  3: {
    name: "Credential Access",
    code: "TA0006",
    description: "Khai thác lỗ hổng ứng dụng web (SQL Injection) để trích xuất kho mật khẩu và dữ liệu bảng bí mật.",
    color: "#f43f5e",
    badgeColor: "text-rose-400 border-rose-500/40",
    bgBadge: "bg-rose-500/10",
    forecast: "Kẻ tấn công inject payload SQL qua tham số tìm kiếm để rút toàn bộ bảng băm mật khẩu và tài khoản quản trị."
  },
  4: {
    name: "Command and Control",
    code: "TA0011",
    description: "Thiết lập kênh liên lạc bí mật với máy chủ C2 thông qua giao thức Webhook nội bộ để nhận lệnh và đẩy dữ liệu.",
    color: "#ec4899",
    badgeColor: "text-pink-400 border-pink-500/40",
    bgBadge: "bg-pink-500/10",
    forecast: "Kẻ tấn công kích hoạt Webhook tự động ra miền ngoài để duy trì kênh truyền dữ liệu ngầm không bị tường lửa ngắt."
  },
  5: {
    name: "Defense Evasion",
    code: "TA0005",
    description: "Sử dụng lại Cookie phiên hợp lệ từ địa chỉ IP lạ nhằm qua mặt cơ chế kiểm soát phiên của hệ thống phòng thủ.",
    color: "#f97316",
    badgeColor: "text-orange-400 border-orange-500/40",
    bgBadge: "bg-orange-500/10",
    forecast: "Đối thủ phát lại phiên ADMIN_SESSION_ID từ mạng bên ngoài, kiểm tra xem SOC có phát hiện sự bất thường IP/User-Agent không."
  },
  6: {
    name: "Exfiltration",
    code: "TA0010",
    description: "Lạm dụng chức năng xuất báo cáo quản trị diện rộng để tải trọn gói hàng trăm nghìn bản ghi nhạy cảm.",
    color: "#a855f7",
    badgeColor: "text-purple-400 border-purple-500/40",
    bgBadge: "bg-purple-500/10",
    forecast: "Giai đoạn rút cạn dữ liệu: Kẻ tấn công kích hoạt endpoint trích xuất hàng loạt 100,000 bản ghi dữ liệu trước khi rút lui."
  },
  7: {
    name: "Impact & Root Cause",
    code: "TA0040",
    description: "Chiếm toàn bộ quyền kiểm soát mục tiêu, hoàn tất chuỗi Kill-Chain và đối chiếu dòng thời gian sự cố.",
    color: "#ef4444",
    badgeColor: "text-red-400 border-red-500/40",
    bgBadge: "bg-red-500/10",
    forecast: "Giai đoạn kết thúc sự cố: Đối chiếu toàn bộ mốc thời gian, đánh giá thiệt hại tài chính và vá triệt để lỗ hổng gốc rễ."
  }
};

/**
 * Calculates predictive next step using Markov state transition probabilities
 * based on the user's solved challenge progress across the 7-phase Kill-Chain.
 */
export function calculatePredictiveNextStep(solvedIds: number[]): PredictiveRecommendation {
  const stepStats = killChainMatrix.map((step) => {
    const redSolved = solvedIds.includes(step.redChallengeId);
    const blueSolved = solvedIds.includes(step.blueChallengeId);
    let completion = 0;
    if (redSolved && blueSolved) completion = 1;
    else if (redSolved || blueSolved) completion = 0.5;

    return {
      stepNumber: step.stepNumber,
      redSolved,
      blueSolved,
      completion,
      data: step
    };
  });

  const totalSteps = stepStats.length;
  const allSolved = stepStats.every((s) => s.completion === 1);

  // If all 7 phases are completed
  if (allSolved) {
    const meta = STEP_TACTIC_META[7];
    return {
      predictedStepNumber: 7,
      recommendedTactic: {
        name: meta.name,
        code: meta.code,
        description: meta.description,
        badgeColor: meta.badgeColor,
        bgBadge: meta.bgBadge
      },
      probability: 98.5,
      confidenceLevel: "VERY_HIGH",
      threatForecast: "Chuỗi 7 giai đoạn Kill-Chain đã được phân tích và khống chế thành công.",
      operationalRationale: "Toàn bộ cờ Red Team và Blue Team đã được giải quyết. Kế hoạch đề xuất là Hardening hệ thống, xây dựng kịch bản Threat Hunting tự động và diễn tập ứng cứu.",
      recommendedAction: "Xuất báo cáo Incident Timeline tổng thể và cấu hình quy tắc giám sát tự động để chống tái diễn.",
      targetChallengeId: 41,
      targetChallengeTitle: "Blue Flag 7 - Final Timeline",
      targetRole: "Both",
      distribution: [
        {
          stepNumber: 7,
          tacticName: "Impact & Root Cause",
          tacticCode: "TA0040",
          probability: 98.5,
          reason: "Toàn bộ chuỗi sự cố đã khép kín; tập trung củng cố phòng thủ dài hạn.",
          isTop: true,
          color: "#ef4444"
        }
      ]
    };
  }

  // Find the primary target step
  // Priority 1: Detection Gap (Red is solved, but Blue detection is missing)
  const gapStep = stepStats.find((s) => s.redSolved && !s.blueSolved);
  // Priority 2: Inverted Gap (Blue solved, but Red exploit vector not understood)
  const invGapStep = stepStats.find((s) => !s.redSolved && s.blueSolved);
  // Priority 3: First unstarted step
  const firstUnstartedStep = stepStats.find((s) => s.completion === 0);
  // Priority 4: First uncompleted step
  const firstIncompleteStep = stepStats.find((s) => s.completion < 1);

  let targetStep = gapStep || invGapStep || firstIncompleteStep || firstUnstartedStep || stepStats[0];

  let detectionGapNotice: string | undefined;
  let targetRole: "Red" | "Blue" | "Both" = "Both";
  let targetChallengeId = targetStep.data.blueChallengeId;
  let targetChallengeTitle = targetStep.data.blueTitle;

  if (targetStep.redSolved && !targetStep.blueSolved) {
    targetRole = "Blue";
    targetChallengeId = targetStep.data.blueChallengeId;
    targetChallengeTitle = targetStep.data.blueTitle;
    detectionGapNotice = `GÓC KHUẤT PHÒNG THỦ (Detection Gap): Kẻ tấn công đã thực hiện thành công bài Red #${targetStep.data.redChallengeId}, nhưng đội Blue Team chưa có chữ ký giám sát #${targetStep.data.blueChallengeId}!`;
  } else if (!targetStep.redSolved && targetStep.blueSolved) {
    targetRole = "Red";
    targetChallengeId = targetStep.data.redChallengeId;
    targetChallengeTitle = targetStep.data.redTitle;
    detectionGapNotice = `ĐIỀU TRA NGƯỢC NGUỒN GỐC: Đã ghi nhận cảnh báo Blue #${targetStep.data.blueChallengeId}, cần thực nghiệm kỹ thuật Red #${targetStep.data.redChallengeId} để tái hiện phương thức khai thác.`;
  } else if (!targetStep.redSolved && !targetStep.blueSolved) {
    targetRole = "Red";
    targetChallengeId = targetStep.data.redChallengeId;
    targetChallengeTitle = targetStep.data.redTitle;
  }

  // Calculate raw Markov weights for distribution across remaining steps
  const candidateWeights: { stepNumber: number; weight: number; reason: string }[] = [];

  stepStats.forEach((s) => {
    if (s.completion === 1) {
      // Completed steps have minimal residual exploration weight
      candidateWeights.push({
        stepNumber: s.stepNumber,
        weight: 1.5,
        reason: "Giai đoạn đã được giải quyết trọn vẹn (Red + Blue)."
      });
      return;
    }

    if (s.stepNumber === targetStep.stepNumber) {
      if (s.redSolved && !s.blueSolved) {
        // High urgency detection gap
        candidateWeights.push({
          stepNumber: s.stepNumber,
          weight: 78,
          reason: "Khoảng trống giám sát SOC: Cần điều tra ngay log để phát hiện bước xâm nhập này."
        });
      } else if (s.completion === 0.5) {
        candidateWeights.push({
          stepNumber: s.stepNumber,
          weight: 65,
          reason: "Giai đoạn đang dang dở (1/2 cờ đã nộp); cần hoàn thiện để ngăn kẻ tấn công tiến sâu."
        });
      } else {
        candidateWeights.push({
          stepNumber: s.stepNumber,
          weight: 58,
          reason: "Bước tiếp theo tự nhiên theo thứ tự chuỗi Kill-Chain tấn công APT."
        });
      }
    } else if (s.stepNumber === targetStep.stepNumber + 1) {
      // Adjacent subsequent tactic
      candidateWeights.push({
        stepNumber: s.stepNumber,
        weight: 22,
        reason: "Xác suất rẽ nhánh kế tiếp khi đối thủ mở rộng bàn đạp tấn công."
      });
    } else if (s.stepNumber === targetStep.stepNumber + 2) {
      candidateWeights.push({
        stepNumber: s.stepNumber,
        weight: 8,
        reason: "Xác suất đối thủ nhảy cóc giai đoạn nhằm rút ngắn thời gian tiếp cận mục tiêu."
      });
    } else {
      candidateWeights.push({
        stepNumber: s.stepNumber,
        weight: 4,
        reason: "Kênh tác chiến tiềm năng ở các pha sau."
      });
    }
  });

  const totalWeight = candidateWeights.reduce((sum, item) => sum + item.weight, 0);

  const distribution: TacticProbabilityItem[] = candidateWeights
    .map((cw) => {
      const meta = STEP_TACTIC_META[cw.stepNumber];
      const prob = Math.round((cw.weight / totalWeight) * 1000) / 10;
      return {
        stepNumber: cw.stepNumber,
        tacticName: meta.name,
        tacticCode: meta.code,
        probability: prob,
        reason: cw.reason,
        isTop: cw.stepNumber === targetStep.stepNumber,
        color: meta.color
      };
    })
    .sort((a, b) => b.probability - a.probability);

  // Top candidate probability
  const topCandidate = distribution[0];
  const predictedStepMeta = STEP_TACTIC_META[topCandidate.stepNumber];

  let confidenceLevel: "VERY_HIGH" | "HIGH" | "MEDIUM" = "HIGH";
  if (topCandidate.probability >= 70) confidenceLevel = "VERY_HIGH";
  else if (topCandidate.probability < 50) confidenceLevel = "MEDIUM";

  let operationalRationale = "";
  if (targetStep.redSolved && !targetStep.blueSolved) {
    operationalRationale = `Phân tích trạng thái phòng thủ: Bạn đã mở khóa cờ Tấn công Red Team #${targetStep.data.redChallengeId}, nhưng phòng tuyến Blue Team #${targetStep.data.blueChallengeId} hiện chưa được xác nhận. Tỷ lệ đe dọa thực tế là cao nhất ở bước này vì đây là "điểm mù giám sát" đối thủ đang tận dụng.`;
  } else if (!targetStep.redSolved && targetStep.blueSolved) {
    operationalRationale = `Phân tích nguyên nhân gốc: Đã nắm bắt được cờ phát hiện Blue Team #${targetStep.data.blueChallengeId}, hãy quay lại thực thi kỹ thuật Red Team #${targetStep.data.redChallengeId} để hiểu rõ payload mà kẻ tấn công đã sử dụng.`;
  } else {
    const prevDone = targetStep.stepNumber > 1 ? stepStats[targetStep.stepNumber - 2].completion : 1;
    operationalRationale = prevDone >= 0.5
      ? `Theo chuỗi vận động APT, sau khi giai đoạn P${targetStep.stepNumber - 1} hoàn tất, có ${topCandidate.probability}% xác suất kẻ tấn công sẽ tiến hành ${predictedStepMeta.name} (${predictedStepMeta.code}). Đây là giai đoạn trọng yếu cần ưu tiên giải quyết ngay.`
      : `Dựa trên mô hình ma trận Kill-Chain, giai đoạn P${targetStep.stepNumber} (${predictedStepMeta.name}) là mắt xích quan trọng nhất tiếp theo trong chuỗi kịch bản.`;
  }

  const recommendedAction = targetRole === "Blue"
    ? `Tập trung vào thử thách Blue Team #${targetChallengeId}: "${targetChallengeTitle}" (${targetStep.data.blueDetection})`
    : `Mở thử thách Red Team #${targetChallengeId}: "${targetChallengeTitle}" để giải phóng cờ tấn công (${targetStep.data.redTechnique})`;

  return {
    predictedStepNumber: topCandidate.stepNumber,
    recommendedTactic: {
      name: predictedStepMeta.name,
      code: predictedStepMeta.code,
      description: predictedStepMeta.description,
      badgeColor: predictedStepMeta.badgeColor,
      bgBadge: predictedStepMeta.bgBadge
    },
    probability: topCandidate.probability,
    confidenceLevel,
    threatForecast: predictedStepMeta.forecast,
    operationalRationale,
    recommendedAction,
    targetChallengeId,
    targetChallengeTitle,
    targetRole,
    distribution,
    detectionGapNotice
  };
}
