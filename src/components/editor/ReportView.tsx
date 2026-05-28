"use client";

import { FormEvent, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Download,
  DollarSign,
  FileText,
  ListChecks,
  Sparkles,
} from "lucide-react";
import { saveLead } from "@/lib/leads/local-leads";
import { buildExecutiveReport } from "@/lib/simulator/report";
import { formatHours, formatMoney, formatPercent } from "@/lib/simulator/impact";
import { useEditorStore } from "@/store/editor-store";

export function ReportView() {
  const nodes = useEditorStore((state) => state.nodes);
  const edges = useEditorStore((state) => state.edges);
  const setMode = useEditorStore((state) => state.setMode);
  const tenantName = useEditorStore((state) => state.tenantName);
  const projectName = useEditorStore((state) => state.projectName);
  const report = buildExecutiveReport(nodes, edges);

  return (
    <section className="report-print-surface min-h-0 overflow-y-auto bg-[#090a0f]">
      <div className="mx-auto max-w-6xl px-8 py-8">
        <div className="print:hidden flex items-center justify-between">
          <button
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
            onClick={() => setMode("simulate")}
          >
            <ArrowLeft size={16} />
            Volver al canvas
          </button>
          <div className="flex items-center gap-2">
            <button
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/6 px-3 py-2 text-sm text-white/72 transition hover:bg-white/10 hover:text-white"
              onClick={() => window.print()}
            >
              <Download size={16} />
              Exportar PDF
            </button>
            <div className="flex items-center gap-2 rounded-xl border border-blue-300/20 bg-blue-300/10 px-3 py-2 text-sm text-blue-100">
              <FileText size={16} />
              Caso ejecutivo preliminar
            </div>
          </div>
        </div>

        <header className="mt-8 border-b border-white/10 pb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-200/70">Simulador IA</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-semibold tracking-normal text-white">{report.title}</h1>
          <p className="mt-4 max-w-4xl text-base leading-7 text-white/62">{report.problem}</p>
        </header>

        <div className="mt-6 grid grid-cols-4 gap-3">
          <MetricCard icon={BadgeCheck} label="Areas" value={`${report.scope.areas}`} />
          <MetricCard icon={Clock3} label="Actividades" value={`${report.scope.activities}`} />
          <MetricCard icon={BrainCircuit} label="Intervenciones" value={`${report.scope.interventions}`} />
          <MetricCard icon={DollarSign} label="Conexiones" value={`${report.scope.semanticConnections}`} />
        </div>

        <section className="mt-6 rounded-2xl border border-blue-200/15 bg-blue-300/10 p-6">
          <div className="grid grid-cols-[1fr_170px] items-start gap-5">
            <div>
              <div className="flex items-center gap-2 text-blue-100">
                <CheckCircle2 size={18} />
                <h2 className="text-lg font-semibold">Lectura ejecutiva</h2>
              </div>
              <p className="mt-4 text-2xl font-semibold text-white">{report.decision.signal}</p>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-blue-50/64">{report.decision.summary}</p>
            </div>
            <div className="rounded-xl border border-blue-100/20 bg-black/20 p-4 text-right">
              <p className="text-xs uppercase tracking-[0.16em] text-blue-50/48">Preparacion</p>
              <p className="mt-2 text-4xl font-semibold text-blue-50">{report.decision.readinessScore}</p>
              <p className="mt-1 text-xs text-blue-50/46">sobre 100</p>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-[1.1fr_0.9fr] gap-5">
          <section className="rounded-2xl border border-white/10 bg-white/[0.045] p-6">
            <div className="flex items-center gap-2 text-blue-100">
              <Sparkles size={18} />
              <h2 className="text-lg font-semibold">Recomendacion principal</h2>
            </div>
            {report.topRecommendation ? (
              <div className="mt-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-semibold text-white">{report.topRecommendation.name}</h3>
                    <p className="mt-2 max-w-2xl text-sm leading-6 text-white/62">{report.topRecommendation.description}</p>
                  </div>
                  <div className="rounded-xl border border-blue-200/20 bg-blue-300/10 px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.16em] text-blue-100/48">Score</p>
                    <p className="mt-1 text-2xl font-semibold text-blue-50">{report.topRecommendation.score}</p>
                  </div>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                  <InfoBlock title="Por que aplica" body={report.topRecommendation.rationale} />
                  <InfoBlock title="Rol humano" body={report.topRecommendation.humanRole} />
                </div>
                {report.topRecommendation.calibration ? (
                  <div className="mt-3 rounded-xl border border-emerald-200/20 bg-emerald-300/10 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">Calibracion del patron</p>
                      <span className="rounded-lg bg-black/22 px-3 py-1 text-xs uppercase tracking-[0.14em] text-emerald-50/62">
                        {report.topRecommendation.calibration.confidence}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-white/58">{report.topRecommendation.calibration.sourceSummary}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-white/52">
                      <span className="rounded-lg border border-white/8 bg-white/5 px-3 py-2">
                        Muestra: {report.topRecommendation.calibration.sampleSize} caso(s)
                      </span>
                      <span className="rounded-lg border border-white/8 bg-white/5 px-3 py-2">
                        Revision: {report.topRecommendation.calibration.lastReviewedAt}
                      </span>
                    </div>
                  </div>
                ) : null}
                {report.topRecommendation.narrative ? (
                  <div className="mt-3 rounded-xl border border-violet-200/20 bg-violet-300/10 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-white">Narrativa contextual</p>
                      <span className="rounded-lg bg-black/22 px-3 py-1 text-xs uppercase tracking-[0.14em] text-violet-50/58">
                        {report.topRecommendation.narrative.provider}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                      <InfoBlock title="Resumen ejecutivo" body={report.topRecommendation.narrative.executiveSummary} />
                      <InfoBlock title="Argumento interno" body={report.topRecommendation.narrative.buyerArgument} />
                    </div>
                  </div>
                ) : null}
                {report.topRecommendation.evidence.length ? (
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/24 p-4">
                    <p className="font-semibold text-white">Evidencia detectada</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {report.topRecommendation.evidence.map((item) => (
                        <span key={item} className="rounded-lg bg-blue-300/10 px-3 py-1.5 text-xs text-blue-50/72">
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : null}
                {report.topRecommendation.toolCostEstimate ? (
                  <div className="mt-3 rounded-xl border border-white/10 bg-black/24 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-white">Matriz de costo estimada</p>
                        <p className="mt-1 text-sm leading-5 text-white/50">{report.topRecommendation.toolCostEstimate.basis}</p>
                      </div>
                      <ReportNumber
                        label="Herramientas/mes"
                        value={formatMoney(report.topRecommendation.toolCostEstimate.monthlyExpected)}
                      />
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {report.topRecommendation.toolCostEstimate.components.slice(0, 3).map((component) => (
                        <div key={component.component} className="rounded-lg border border-white/8 bg-white/5 p-3">
                          <p className="text-sm font-semibold text-white">{component.component}</p>
                          <p className="mt-1 text-xs text-white/48">{component.assumption}</p>
                          <p className="mt-3 text-sm font-semibold text-blue-100">{formatMoney(component.monthlyExpected)}/mes</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className="mt-4 text-sm text-white/54">Simula IA para generar recomendaciones sobre el mapa.</p>
            )}
          </section>

          <section className="rounded-2xl border border-white/10 bg-white/[0.045] p-6">
            <h2 className="text-lg font-semibold">Impacto agregado</h2>
            <p className="mt-2 text-sm leading-6 text-white/50">
              Estimacion del portafolio priorizado de intervenciones, no una cotizacion final.
            </p>
            <div className="mt-5 grid gap-3">
              <div className="rounded-xl border border-white/10 bg-black/24 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-white/38">Horas liberadas</p>
                <p className="mt-2 text-3xl font-semibold">{report.expectedImpact.hours}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-black/24 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/38">Ahorro bruto</p>
                  <p className="mt-2 text-2xl font-semibold">{report.expectedImpact.savings}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/24 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/38">Costo IA mensual</p>
                  <p className="mt-2 text-2xl font-semibold">{report.expectedImpact.aiMonthlyCost}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/24 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/38">Impacto neto</p>
                  <p className="mt-2 text-2xl font-semibold">{report.expectedImpact.netMonthlyImpact}</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-black/24 p-4">
                  <p className="text-xs uppercase tracking-[0.16em] text-white/38">Inversion inicial</p>
                  <p className="mt-2 text-2xl font-semibold">{report.expectedImpact.setupCost}</p>
                </div>
              </div>
              <div className="rounded-xl border border-blue-200/15 bg-blue-300/10 p-4">
                <p className="text-xs uppercase tracking-[0.16em] text-blue-50/46">Payback estimado</p>
                <p className="mt-2 text-3xl font-semibold text-blue-50">{report.expectedImpact.payback}</p>
              </div>
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.045] p-6">
          <h2 className="text-lg font-semibold">Anatomia modelada</h2>
          <div className="mt-5 grid grid-cols-4 gap-3">
            <ReportNumber
              label="Actividades con insumos"
              value={`${report.completeness.activitiesWithInputs}/${report.completeness.totalActivities}`}
            />
            <ReportNumber
              label="Actividades con herramientas"
              value={`${report.completeness.activitiesWithTools}/${report.completeness.totalActivities}`}
            />
            <ReportNumber
              label="Actividades con reglas"
              value={`${report.completeness.activitiesWithRules}/${report.completeness.totalActivities}`}
            />
            <ReportNumber
              label="Actividades con dolor"
              value={`${report.completeness.activitiesWithPain}/${report.completeness.totalActivities}`}
            />
          </div>
          {report.model.activities.length ? (
            <div className="mt-5 grid gap-3">
              {report.model.activities.slice(0, 4).map((activity) => (
                <article key={activity.id} className="rounded-xl border border-white/10 bg-black/22 p-4">
                  <p className="font-semibold text-white">{activity.label}</p>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/56">
                    <span className="rounded bg-white/7 px-2 py-1">{activity.inputIds.length} insumos</span>
                    <span className="rounded bg-white/7 px-2 py-1">{activity.toolIds.length} herramientas</span>
                    <span className="rounded bg-white/7 px-2 py-1">{activity.ruleIds.length} reglas</span>
                    <span className="rounded bg-white/7 px-2 py-1">{activity.painIds.length} dolores</span>
                    <span className="rounded bg-white/7 px-2 py-1">{activity.interventionIds.length} IA</span>
                  </div>
                </article>
              ))}
            </div>
          ) : null}
        </section>

        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.045] p-6">
          <h2 className="text-lg font-semibold">Intervenciones priorizadas</h2>
          <div className="mt-5 grid gap-3">
            {report.interventions.map((intervention) => {
              const expected = intervention.data.ai?.impact?.scenarios.find((scenario) => scenario.type === "esperado");
              return (
                <article
                  key={intervention.id}
                  className="grid grid-cols-[1fr_120px_120px_120px_110px] items-center gap-3 rounded-xl border border-white/10 bg-black/22 p-4"
                >
                  <div>
                    <p className="font-semibold text-white">{intervention.data.label}</p>
                    <p className="mt-1 text-sm leading-5 text-white/54">{intervention.data.ai?.rationale}</p>
                  </div>
                  <ReportNumber label="Reduccion" value={expected ? formatPercent(expected.reductionPercent) : "N/D"} />
                  <ReportNumber label="Horas" value={expected ? formatHours(expected.hoursSaved) : "N/D"} />
                  <ReportNumber label="Neto" value={expected ? formatMoney(expected.netMonthlyImpact) : "N/D"} />
                  <ReportNumber label="Payback" value={expected ? `${expected.paybackMonths?.toFixed(1) ?? "N/D"} m` : "N/D"} />
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-6 grid grid-cols-[0.95fr_1.05fr] gap-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6">
            <div className="flex items-center gap-2 text-amber-100">
              <ListChecks size={18} />
              <h2 className="text-lg font-semibold text-white">Supuestos y datos faltantes</h2>
            </div>
            <BulletList title="Supuestos usados" items={report.assumptions} />
            <BulletList title="Datos por confirmar" items={report.dataGaps.length ? report.dataGaps : ["No hay brechas criticas detectadas en esta version del modelo."]} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6">
            <div className="flex items-center gap-2 text-rose-100">
              <AlertTriangle size={18} />
              <h2 className="text-lg font-semibold text-white">Riesgos de implementacion</h2>
            </div>
            <ul className="mt-4 space-y-3">
              {report.risks.map((risk) => (
                <li key={risk} className="rounded-xl border border-white/10 bg-black/22 px-4 py-3 text-sm leading-6 text-white/58">
                  {risk}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-3 gap-4 pb-12">
          {report.implementationPlan.map((step) => (
            <StepCard key={step.title} title={step.title} body={step.body} />
          ))}
        </section>

        <LeadCaptureSection organization={tenantName} projectName={projectName} />
      </div>
    </section>
  );
}

function MetricCard({ icon: Icon, label, value }: { icon: typeof BadgeCheck; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-4">
      <Icon className="text-blue-200" size={18} />
      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-white/38">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
    </div>
  );
}

function InfoBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/24 p-4">
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-2 leading-6 text-white/58">{body}</p>
    </div>
  );
}

function ReportNumber({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/6 px-3 py-2 text-right">
      <p className="text-[10px] uppercase tracking-[0.14em] text-white/36">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}

function BulletList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-5">
      <p className="text-sm font-semibold text-white">{title}</p>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="rounded-lg border border-white/8 bg-black/20 px-3 py-2 text-sm leading-5 text-white/56">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StepCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-5">
      <p className="font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-white/56">{body}</p>
    </div>
  );
}

function LeadCaptureSection({ organization, projectName }: { organization: string; projectName: string }) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    saveLead({
      organization,
      projectName,
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      role: String(formData.get("role") ?? ""),
      urgency: String(formData.get("urgency") ?? ""),
      message: String(formData.get("message") ?? ""),
    });
    setSubmitted(true);
    event.currentTarget.reset();
  };

  return (
    <section className="print:hidden mt-6 rounded-2xl border border-blue-200/20 bg-blue-300/10 p-6">
      <div className="grid grid-cols-[0.9fr_1.1fr] gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-blue-100/60">Siguiente paso</p>
          <h2 className="mt-3 text-2xl font-semibold text-white">Convertir esta simulacion en piloto</h2>
          <p className="mt-3 text-sm leading-6 text-blue-50/62">
            Deja tus datos para revisar supuestos, validar integraciones y aterrizar una propuesta de implementacion.
          </p>
          {submitted ? (
            <p className="mt-4 rounded-xl border border-emerald-200/20 bg-emerald-300/10 px-4 py-3 text-sm text-emerald-50">
              Lead capturado localmente. Luego lo conectamos a CRM, email o base de datos.
            </p>
          ) : null}
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          <LeadInput name="name" label="Nombre" required />
          <LeadInput name="email" label="Email" type="email" required />
          <LeadInput name="role" label="Rol" />
          <label className="block">
            <span className="text-xs font-medium text-blue-50/54">Urgencia</span>
            <select name="urgency" className="mt-2 w-full rounded-xl border border-white/10 bg-black/24 px-3 py-2 text-sm outline-none">
              <option>Exploracion</option>
              <option>Piloto este trimestre</option>
              <option>Proyecto urgente</option>
            </select>
          </label>
          <label className="col-span-2 block">
            <span className="text-xs font-medium text-blue-50/54">Contexto adicional</span>
            <textarea
              name="message"
              rows={3}
              className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-black/24 px-3 py-2 text-sm outline-none"
              placeholder="Que restriccion, sistema o stakeholder deberiamos considerar?"
            />
          </label>
          <button className="col-span-2 rounded-xl bg-blue-300 px-4 py-3 text-sm font-semibold text-blue-950 transition hover:bg-blue-200">
            Solicitar revision del caso
          </button>
        </form>
      </div>
    </section>
  );
}

function LeadInput({
  name,
  label,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-blue-50/54">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="mt-2 w-full rounded-xl border border-white/10 bg-black/24 px-3 py-2 text-sm outline-none"
      />
    </label>
  );
}
