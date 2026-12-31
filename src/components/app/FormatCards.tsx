import { EXPORTERS, EXPORTER_ORDER } from "../../core/exporters";
import type { ExporterId } from "../../core/exporters/types";
import type { MessageKey } from "../../i18n";
import { useI18n } from "./i18n";
import type { FormatState } from "./settings";

type Props = {
  formats: FormatState;
  thingsAvailable: boolean;
  onToggle: (id: ExporterId, enabled: boolean) => void;
  onOptions: <K extends ExporterId>(id: K, patch: Partial<FormatState[K]["options"]>) => void;
};

function Check({
  label,
  checked,
  onChange,
}: {
  label: MessageKey;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <label className="option">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {t(label)}
    </label>
  );
}

function FormatOptions({
  id,
  formats,
  onOptions,
}: Omit<Props, "onToggle" | "thingsAvailable"> & { id: ExporterId }) {
  const { t } = useI18n();
  switch (id) {
    case "csv": {
      const o = formats.csv.options;
      return (
        <div className="format-options">
          <Check
            label="opt.csv.formulaGuard"
            checked={o.formulaGuard}
            onChange={(v) => onOptions("csv", { formulaGuard: v })}
          />
        </div>
      );
    }
    case "markdown": {
      const o = formats.markdown.options;
      return (
        <div className="format-options">
          <fieldset className="option-group">
            <legend>{t("opt.markdown.style")}</legend>
            {(["obsidian", "plain"] as const).map((style) => (
              <label key={style} className="option">
                <input
                  type="radio"
                  name="markdown-style"
                  checked={o.style === style}
                  onChange={() => onOptions("markdown", { style })}
                />
                {t(style === "obsidian" ? "opt.markdown.styleObsidian" : "opt.markdown.stylePlain")}
              </label>
            ))}
          </fieldset>
          <Check
            label="opt.markdown.singleFile"
            checked={o.singleFile}
            onChange={(v) => onOptions("markdown", { singleFile: v })}
          />
        </div>
      );
    }
    case "ics": {
      const o = formats.ics.options;
      return (
        <div className="format-options">
          <Check
            label="opt.ics.stepsAsSubtasks"
            checked={o.stepsAsSubtasks}
            onChange={(v) => onOptions("ics", { stepsAsSubtasks: v })}
          />
        </div>
      );
    }
    case "todoist": {
      const o = formats.todoist.options;
      return (
        <div className="format-options">
          <Check
            label="opt.todoist.includeCompleted"
            checked={o.includeCompleted}
            onChange={(v) => onOptions("todoist", { includeCompleted: v })}
          />
          <Check
            label="opt.todoist.includeCheckedSteps"
            checked={o.includeCheckedSteps}
            onChange={(v) => onOptions("todoist", { includeCheckedSteps: v })}
          />
          <Check
            label="opt.todoist.categoriesAsLabels"
            checked={o.categoriesAsLabels}
            onChange={(v) => onOptions("todoist", { categoriesAsLabels: v })}
          />
        </div>
      );
    }
    default:
      return null;
  }
}

/** Todoist 官方的 Microsoft To Do 导入器（只能在网页版使用，三种语言共用同一页面） */
const TODOIST_IMPORTER = "https://www.todoist.com/importer/microsoft-todo";

/** 卡片上显示的文件类型 */
const EXT: Record<ExporterId, string> = {
  json: ".json",
  csv: ".csv",
  markdown: ".md",
  ics: ".ics",
  todoist: "todoist.csv",
  things: "things://",
};

export function FormatCards({ formats, thingsAvailable, onToggle, onOptions }: Props) {
  const { t, locale } = useI18n();
  const ticktickHelp =
    locale === "zh-CN"
      ? "https://help.dida365.com/"
      : "https://help.ticktick.com/articles/7055781405648748544";

  return (
    <div className="formats">
      {/* SPEC 3.5：目标应用自带 Microsoft To Do 导入时，在格式卡片区顶部提前告知 */}
      <div className="format-tips">
        <p>
          {t("app.formats.ticktick")}{" "}
          <a href={ticktickHelp} target="_blank" rel="noopener noreferrer">
            {t("app.formats.ticktickLink")}
          </a>
        </p>
        <p>
          {t("app.formats.todoist")}{" "}
          <a href={TODOIST_IMPORTER} target="_blank" rel="noopener noreferrer">
            {t("app.formats.todoistLink")}
          </a>
        </p>
      </div>
      <div className="format-grid">
        {EXPORTER_ORDER.map((id) => {
          const exporter = EXPORTERS[id];
          const disabled = id === "things" && !thingsAvailable;
          const enabled = formats[id].enabled && !disabled;
          return (
            <div
              key={id}
              className={`format-tile${enabled ? " selected" : ""}${disabled ? " disabled" : ""}`}
            >
              <label className="format-title">
                <input
                  type="checkbox"
                  checked={enabled}
                  disabled={disabled}
                  onChange={(e) => onToggle(id, e.target.checked)}
                />
                <span className="format-name">{t(exporter.label)}</span>
                <span className="chip">{EXT[id]}</span>
              </label>
              {id === "json" && (
                <span className="badge accent">{t("app.formats.recommended")}</span>
              )}
              <p className="format-targets">{t(exporter.targets)}</p>
              {disabled ? (
                <p className="hint">{t("app.formats.appleOnly")}</p>
              ) : (
                <p className="format-losses">
                  <span className="loss-label">{t("app.formats.losses")}</span> {t(exporter.losses)}
                </p>
              )}
              {enabled && <FormatOptions id={id} formats={formats} onOptions={onOptions} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
