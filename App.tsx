
import React, { useState, useEffect } from 'react';
import { User, StudentProfile, AnalysisResult } from './types';
import { authService } from './services/authService';
import { analyzeReadiness } from './services/geminiService';
import Layout from './components/Layout';
import AnalysisDashboard from './components/AnalysisDashboard';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [analysisError, setAnalysisError] = useState('');

  // Form State
  const [formData, setFormData] = useState<StudentProfile>({
    fullName: '',
    email: '',
    location: '',
    college: '',
    collegeTier: 'Tier 2',
    degree: '',
    department: '',
    attendance: 85,
    cgpa: 7.5,
    skills: '',
    hackathons: '',
    certifications: '',
    projects: '',
    internshipDetails: '',
    resumeScore: 70,
    dsaFrequency: 'weekly',
    mockInterviewScore: 60
  });

  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    setLoading(false);
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      let loggedUser;
      if (authMode === 'login') {
        loggedUser = await authService.signIn(email, password);
      } else {
        loggedUser = await authService.signUp(email, password);
      }
      setUser(loggedUser);
      setFormData(prev => ({ ...prev, email: loggedUser.email, fullName: loggedUser.displayName || prev.fullName }));
    } catch (err) {
      setError('Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authService.signOut();
    setUser(null);
    setResult(null);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnalyzing(true);
    setAnalysisError('');
    try {
      const analysisResult = await analyzeReadiness(formData);
      setResult(analysisResult);
    } catch (err: any) {
      console.error(err);
      if (err.message?.includes('429') || err.message?.includes('quota')) {
        setAnalysisError('AI quota exceeded. Please wait a minute and try again, or check your API configuration.');
      } else {
        setAnalysisError('The AI engine is currently unavailable. Please check your internet connection and try again.');
      }
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
          <p className="text-slate-400 font-medium text-sm animate-pulse">Initializing Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Layout user={null} onLogout={() => {}}>
        <div className="max-w-md mx-auto mt-20 px-4">
          <div className="bg-white p-10 rounded-3xl shadow-2xl border border-slate-100">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-3.04l.547-.547c1.56-1.56 1.909-3.97 1.043-5.94M14 19c1.744-2.772 2.753-6.054 2.753-9.571m-3.44 3.04l-.547-.547c-1.56-1.56-1.909-3.97-1.043-5.94M9 19c1.744-2.772 2.753-6.054 2.753-9.571m-3.44 3.04l-.547-.547c-1.56-1.56-1.909-3.97-1.043-5.94" />
              </svg>
            </div>
            <h2 className="text-3xl font-extrabold text-slate-900 mb-2">Welcome Back</h2>
            <p className="text-slate-500 mb-10 text-sm">Empowering your career journey with AI insights.</p>
            
            {error && <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl font-medium">{error}</div>}
            
            <form onSubmit={handleAuth} className="space-y-5">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                <input
                  type="email" required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all placeholder-slate-300"
                  placeholder="name@university.edu"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Password</label>
                <input
                  type="password" required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all placeholder-slate-300"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]"
              >
                {loading ? 'Processing...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
            
            <div className="mt-8 text-center">
              <button
                onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
              >
                {authMode === 'login' ? "New here? Create an account" : "Already registered? Sign in"}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      <div className="max-w-7xl mx-auto px-4 py-12">
        {!result ? (
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block py-1 px-3 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-widest mb-4">Placement Intelligence</span>
              <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight sm:text-6xl mb-6">
                Map Your <span className="text-indigo-600">Career Gap</span>
              </h1>
              <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed">
                Provide your academic and professional profile for a deep analysis of your current market standing and a structured roadmap to success.
              </p>
            </div>

            <form onSubmit={handleAnalyze} className="bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl border border-slate-100 space-y-16">
              {/* Section 1: Personal & College Info */}
              <section>
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-100">1</div>
                  <h2 className="text-2xl font-bold text-slate-800">Background & Institution</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Full Name</label>
                    <input
                      type="text" required
                      value={formData.fullName}
                      onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. Alex Rivera"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Location</label>
                    <input
                      type="text" required
                      value={formData.location}
                      onChange={e => setFormData({ ...formData, location: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. Mumbai, India"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">University/College</label>
                    <input
                      type="text" required
                      value={formData.college}
                      onChange={e => setFormData({ ...formData, college: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. National Institute of Technology"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Institutional Tier</label>
                    <select
                      value={formData.collegeTier}
                      onChange={e => setFormData({ ...formData, collegeTier: e.target.value as any })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none bg-white transition-all cursor-pointer"
                    >
                      <option value="Tier 1">Tier 1 (IIT/NIT/Top Global)</option>
                      <option value="Tier 2">Tier 2 (Good Regional/Reputed)</option>
                      <option value="Tier 3">Tier 3 (Local/Affiliated)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Degree</label>
                    <input
                      type="text" required
                      value={formData.degree}
                      onChange={e => setFormData({ ...formData, degree: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. B.Tech / BE"
                    />
                  </div>
                  <div className="lg:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Department/Domain</label>
                    <input
                      type="text" required
                      value={formData.department}
                      onChange={e => setFormData({ ...formData, department: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. Artificial Intelligence & Data Science"
                    />
                  </div>
                </div>
              </section>

              {/* Section 2: Performance & Expertise */}
              <section>
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-100">2</div>
                  <h2 className="text-2xl font-bold text-slate-800">Academic & Technical Core</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Attendance %</label>
                    <input
                      type="number" min="0" max="100" required
                      value={formData.attendance}
                      onChange={e => setFormData({ ...formData, attendance: parseInt(e.target.value) })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Current CGPA</label>
                    <input
                      type="number" step="0.1" min="0" max="10" required
                      value={formData.cgpa}
                      onChange={e => setFormData({ ...formData, cgpa: parseFloat(e.target.value) })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">DSA Routine</label>
                    <select
                      value={formData.dsaFrequency}
                      onChange={e => setFormData({ ...formData, dsaFrequency: e.target.value as any })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none bg-white transition-all cursor-pointer"
                    >
                      <option value="daily">Daily Discipline</option>
                      <option value="weekly">Weekly Consistency (2-3 days)</option>
                      <option value="rarely">Occasional Practice</option>
                      <option value="never">No Active Practice</option>
                    </select>
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Mastered Technologies</label>
                    <input
                      type="text" required
                      value={formData.skills}
                      onChange={e => setFormData({ ...formData, skills: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. React, Node.js, TensorFlow, Kubernetes, SQL"
                    />
                  </div>
                </div>
              </section>

              {/* Section 3: Experience & Portfolios */}
              <section>
                <div className="flex items-center gap-4 mb-10">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-lg shadow-indigo-100">3</div>
                  <h2 className="text-2xl font-bold text-slate-800">Portfolio & Experience</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Major Projects</label>
                    <textarea
                      required
                      value={formData.projects}
                      onChange={e => setFormData({ ...formData, projects: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none h-28 resize-none transition-all"
                      placeholder="Describe your top 2-3 technical projects with impact..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Hackathons & Competitive Events</label>
                    <textarea
                      required
                      value={formData.hackathons}
                      onChange={e => setFormData({ ...formData, hackathons: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none h-24 resize-none transition-all"
                      placeholder="Mention rankings, SIH participation, or coding contest ratings..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Professional Certifications</label>
                    <textarea
                      required
                      value={formData.certifications}
                      onChange={e => setFormData({ ...formData, certifications: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none h-24 resize-none transition-all"
                      placeholder="e.g. AWS Certified Cloud Practitioner, Meta Front-End Spec, Oracle Java Cert..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Internship Experience</label>
                    <textarea
                      value={formData.internshipDetails}
                      onChange={e => setFormData({ ...formData, internshipDetails: e.target.value })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none h-24 resize-none transition-all"
                      placeholder="Company Name, Role, Duration, and Core Achievements..."
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Resume Maturity Score (0-100)</label>
                    <input
                      type="number" min="0" max="100" required
                      value={formData.resumeScore}
                      onChange={e => setFormData({ ...formData, resumeScore: parseInt(e.target.value) })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 ml-1">Interview Readiness (0-100)</label>
                    <input
                      type="number" min="0" max="100" required
                      value={formData.mockInterviewScore}
                      onChange={e => setFormData({ ...formData, mockInterviewScore: parseInt(e.target.value) })}
                      className="w-full px-5 py-3 rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>
              </section>

              <div className="pt-10 border-t border-slate-50">
                {analysisError && (
                  <div className="mb-8 p-6 bg-red-50 border border-red-100 rounded-3xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
                    <div className="w-10 h-10 bg-red-100 text-red-600 rounded-full flex items-center justify-center flex-shrink-0 font-bold">!</div>
                    <p className="text-red-700 font-semibold">{analysisError}</p>
                  </div>
                )}
                <button
                  type="submit"
                  disabled={analyzing}
                  className="w-full py-5 bg-indigo-600 text-white rounded-[1.5rem] font-bold text-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-4 shadow-xl shadow-indigo-100 disabled:opacity-80 active:scale-[0.99]"
                >
                  {analyzing ? (
                    <>
                      <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-white"></div>
                      AI is evaluating your career trajectory...
                    </>
                  ) : (
                    <>
                      <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.618.309a2 2 0 01-1.789 0l-.618-.309a6 6 0 00-3.86-.517l-2.387.477a2 2 0 00-1.022.547V18a2 2 0 002 2h11a2 2 0 002-2v-2.572zM12 11V3.5l3 3m-3-3l-3 3" />
                      </svg>
                      Generate Full Gap Analysis
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-8 rounded-[2rem] shadow-xl border border-slate-100 gap-6 no-print">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-900">Analysis Complete</h2>
                <p className="text-slate-500 font-medium">Ready for {formData.fullName} • {formData.college}</p>
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <button
                  onClick={() => window.print()}
                  className="flex-1 md:flex-none px-8 py-4 bg-slate-900 text-white hover:bg-black rounded-2xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg shadow-slate-200"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Report
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="flex-1 md:flex-none px-8 py-4 bg-white border-2 border-slate-100 hover:bg-slate-50 text-slate-600 rounded-2xl font-bold transition-all"
                >
                  Recalculate
                </button>
              </div>
            </div>
            <AnalysisDashboard result={result} />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default App;
