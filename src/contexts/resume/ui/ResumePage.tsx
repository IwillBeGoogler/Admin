import { UploadIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { useI18n } from "@/shared/i18n";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { PageHeader } from "@/shared/ui/states";
import { analyzeResume, type CheckStatus } from "../domain/analyze";

const VARIANT = { pass: "success", warn: "warning", fail: "destructive" } as const satisfies Record<
  CheckStatus,
  string
>;

export function ResumePage() {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const result = useMemo(() => analyzeResume(text), [text]);

  const onFile = async (file: File | undefined) => {
    if (file) setText(await file.text());
  };

  return (
    <div className="space-y-4">
      <PageHeader title={t("resume.title")} description={t("resume.note")} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("resume.input")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <textarea
              aria-label={t("resume.input")}
              className="min-h-96 w-full rounded-md border border-border bg-background p-3 font-mono text-sm"
              placeholder={t("resume.placeholder")}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <Button variant="outline" asChild>
                <label className="cursor-pointer">
                  <UploadIcon aria-hidden /> {t("resume.upload")}
                  <input
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    className="sr-only"
                    onChange={(e) => void onFile(e.target.files?.[0])}
                  />
                </label>
              </Button>
              <Button variant="ghost" onClick={() => setText("")} disabled={!text}>
                {t("resume.clear")}
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("resume.result")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-semibold tabular-nums" aria-live="polite">
                {result.score}
              </span>
              <span className="text-sm text-muted-foreground">
                {t("resume.stats", { words: result.words, bullets: result.bullets })}
              </span>
            </div>
            <ul className="space-y-3">
              {result.checks.map((c) => (
                <li key={c.id} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{t(`resume.c.${c.id}`)}</span>
                    <Badge variant={text.trim() ? VARIANT[c.status] : "secondary"}>
                      {t(`resume.v.${c.id}`, { n: c.value })}
                    </Badge>
                  </div>
                  {text.trim() && c.status !== "pass" ? (
                    <p className="text-xs text-muted-foreground">{t(`resume.tip.${c.id}`)}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
