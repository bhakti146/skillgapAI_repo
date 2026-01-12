
import React from 'react';
import { AnalysisResult } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

interface AnalysisDashboardProps {
  result: AnalysisResult;
}

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ result }) => {
  const readinessColor = result.readinessLevel === 'High' ? '#10b981' : result.readinessLevel === 'Medium' ? '#f59e0b' : '#ef4444';

  const radarData = [
    { subject: 'DSA', A: result.strongAreas.some(s => s.toLowerCase().includes('dsa')) ? 95 : 45 },
    { subject: 'Cores', A: result.score > 80 ? 90 : 65 },
    { subject: 'Projects', A: result.strongAreas.some(s => s.toLowerCase().includes('project')) ? 92 : 55 },
    { subject: 'Communication', A: result.score > 70 ? 85 : 55 },
    { subject: 'System Design', A: result.score > 85 ? 88 : 40 },
  ];

  return (
    <div className="space-y-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Readiness Score Card */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col items-center justify-center relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-1000"></div>
          
          <h3 className="text-xl font-bold text-slate-800 mb-8 z-10">Market Readiness Score</h3>
          <div className="relative w-56 h-56 z-10">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={[{ value: result.score }, { value: 100 - result.score }]}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  startAngle={90}
                  endAngle={450}
                  dataKey="value"
                  stroke="none"
                >
                  <Cell fill={readinessColor} />
                  <Cell fill="#f8fafc" />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-6xl font-black tracking-tighter" style={{ color: readinessColor }}>{result.score}</span>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Percentile</span>
            </div>
          </div>
          <div className="mt-8 px-8 py-2.5 rounded-2xl text-sm font-bold uppercase tracking-[0.2em] shadow-sm z-10" 
               style={{ backgroundColor: `${readinessColor}10`, color: readinessColor, border: `1px solid ${readinessColor}20` }}>
            {result.readinessLevel} Level
          </div>
        </div>

        {/* Skill Gap Analysis */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl lg:col-span-2 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-bold text-slate-800">Competitive Landscape</h3>
            <span className="text-xs font-bold text-indigo-500 bg-indigo-50 px-3 py-1 rounded-lg">AI Calibrated</span>
          </div>
          <div className="flex-grow min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#f1f5f9" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Current Potential"
                  dataKey="A"
                  stroke={readinessColor}
                  fill={readinessColor}
                  fillOpacity={0.15}
                  strokeWidth={3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Insights & Reasoning */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-indigo-600">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-slate-800 tracking-tight">AI Reasoning</h3>
          </div>
          <p className="text-slate-500 leading-relaxed text-base font-medium mb-10">{result.reasoning}</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-red-400"></div> Critical Gaps
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.weakAreas.map((area, i) => (
                  <span key={i} className="bg-red-50 text-red-600 px-4 py-1.5 rounded-xl text-xs font-bold border border-red-100/50">{area}</span>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-emerald-400"></div> Strong Vectors
              </h4>
              <div className="flex flex-wrap gap-2">
                {result.strongAreas.map((area, i) => (
                  <span key={i} className="bg-emerald-50 text-emerald-600 px-4 py-1.5 rounded-xl text-xs font-bold border border-emerald-100/50">{area}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-10 border-t border-slate-50">
            <h4 className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-6">Risk Identification</h4>
            <div className="space-y-3">
              {result.riskFactors.map((risk, i) => (
                <div key={i} className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-400 mt-2 flex-shrink-0"></div>
                  <p className="text-sm text-slate-600 font-semibold">{risk}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 30-Day Strategy Preview */}
        <div className="bg-indigo-600 p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/5 rounded-full -mb-32 -mr-32 group-hover:scale-110 transition-transform duration-1000"></div>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold tracking-tight">Growth Sprint</h3>
          </div>
          
          <div className="space-y-5 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar no-scrollbar-print">
            {result.roadmap.slice(0, 7).map((task, i) => (
              <div key={i} className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em]">Day {task.day}</span>
                  <span className="text-[9px] bg-indigo-500/50 px-2 py-0.5 rounded-lg border border-indigo-400/30 uppercase font-bold tracking-widest">{task.focus}</span>
                </div>
                <p className="text-sm font-bold leading-relaxed">{task.action}</p>
              </div>
            ))}
            <div className="text-center pt-4 opacity-50">
              <p className="text-xs font-medium">Scroll for full detailed transformation plan</p>
            </div>
          </div>
        </div>
      </div>

      {/* Complete Transformation Roadmap Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
        <div className="p-10 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 tracking-tight">Full 30-Day Transformation Roadmap</h3>
            <p className="text-slate-400 font-medium text-sm mt-1">Structured daily action plan for placement readiness.</p>
          </div>
          <div className="px-5 py-2 bg-indigo-50 text-indigo-600 rounded-2xl text-xs font-bold border border-indigo-100">
            Sprint Phase: v1.0
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                <th className="px-10 py-5 w-24">Timeline</th>
                <th className="px-10 py-5 w-48">Core Focus</th>
                <th className="px-10 py-5">Strategic Action Item</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {result.roadmap.map((task, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-10 py-6 text-sm font-black text-indigo-600">Day {task.day}</td>
                  <td className="px-10 py-6">
                    <span className="text-[10px] font-bold px-3 py-1.5 bg-slate-100 rounded-xl text-slate-500 uppercase tracking-wider transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-600">{task.focus}</span>
                  </td>
                  <td className="px-10 py-6 text-sm text-slate-600 font-medium leading-relaxed">{task.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDashboard;
