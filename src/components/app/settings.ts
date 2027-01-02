import { EXPORTERS, EXPORTER_ORDER } from "../../core/exporters";
import type { ExporterId } from "../../core/exporters/types";
import type { FormatRequest } from "../../core/export/run";
import type { RawData } from "../../core/graph/types";

export type FormatState = {
  [K in ExporterId]: { enabled: boolean; options: (typeof EXPORTERS)[K]["defaultOptions"] };
};

/** 预览页上用户可以调整的全部设置 */
export type Settings = {
  selectedListIds: string[];
  includeCompleted: boolean;
  timeZone: string;
  downloadAttachments: boolean;
  formats: FormatState;
};

/** 默认勾选全部清单；读取失败的清单默认不勾选 */
export function initialSettings(
  raw: RawData,
  timeZone: string,
  failedListIds: ReadonlySet<string> = new Set(),
): Settings {
  const formats = Object.fromEntries(
    EXPORTER_ORDER.map((id) => [
      id,
      // JSON 完整备份默认勾选（SPEC 7.1 "必选推荐"）
      { enabled: id === "json", options: structuredClone(EXPORTERS[id].defaultOptions) },
    ]),
  ) as FormatState;
  return {
    selectedListIds: raw.lists.map((l) => l.id).filter((id) => !failedListIds.has(id)),
    includeCompleted: true,
    timeZone,
    downloadAttachments: false,
    formats,
  };
}

/**
 * 重新读取后沿用之前的设置。勾选按清单 ID 沿用：用户取消勾选的仍不勾选，
 * 新出现的清单和上次读取失败的清单默认勾选。
 */
export function carryOverSettings(
  settings: Settings,
  previous: { raw: RawData; failedListIds: ReadonlySet<string> },
  next: { raw: RawData; failedListIds: ReadonlySet<string> },
): Settings {
  const selected = new Set(settings.selectedListIds);
  const unchecked = new Set(
    previous.raw.lists
      .map((l) => l.id)
      .filter((id) => !previous.failedListIds.has(id) && !selected.has(id)),
  );
  return {
    ...settings,
    selectedListIds: next.raw.lists
      .map((l) => l.id)
      .filter((id) => !next.failedListIds.has(id) && !unchecked.has(id)),
  };
}

export function enabledFormats(formats: FormatState, allowThings: boolean): FormatRequest[] {
  return EXPORTER_ORDER.filter((id) => formats[id].enabled && (id !== "things" || allowThings)).map(
    (id) => ({ id, options: formats[id].options }) as FormatRequest,
  );
}
