import React from 'react';
import {
  Activity,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Users,
  ShieldCheck,
  TrendingUp,
  Zap,
  Building2,
  HeartPulse,
} from 'lucide-react';
import { PatientProfile, RedFlagAlert, TriagePriority } from '../types';

interface TriageLiveMonitorProps {
  currentPatient: PatientProfile;
  hasRedFlag: boolean;
  activeRedFlag: RedFlagAlert | null;
  onSelectPatient: (patientId: string) => void;
}

export const TriageLiveMonitor: React.FC<TriageLiveMonitorProps> = ({
  currentPatient,
  hasRedFlag,
  activeRedFlag,
  onSelectPatient,
}) => {
  const [dbPatients, setDbPatients] = React.useState<any[]>([]);

  React.useEffect(() => {
    fetch('/api/patients')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setDbPatients(data);
        }
      })
      .catch((err) => console.error("Error loading triage patients list:", err));
  }, []);

  const displayPatients = dbPatients.length > 0 ? dbPatients.map((p) => {
    const isCurrent = currentPatient && p.patient_id === currentPatient.patient_id;
    return {
      patient_id: p.patient_id,
      token: p.token_number || "OPD-101",
      name: p.name,
      age: p.age,
      gender: p.gender,
      dept: p.department || "General Medicine",
      priority: (p.consent_granted ? 'P3_ROUTINE' : 'P3_ROUTINE') as TriagePriority,
      chiefComplaint: "Clinical intake complete",
      status: "Intake Complete",
      waitTime: "2 min",
      isCurrent: isCurrent,
    };
  }) : [
    {
      patient_id: currentPatient.patient_id || "CURRENT",
      token: currentPatient.tokenNumber || "OPD-000",
      name: currentPatient.name || "Test Patient",
      age: currentPatient.age,
      gender: currentPatient.gender,
      dept: currentPatient.department,
      priority: hasRedFlag ? 'P1_EMERGENCY' : ('P3_ROUTINE' as TriagePriority),
      chiefComplaint: hasRedFlag
        ? 'Acute retrosternal chest pain with radiation'
        : 'Chronic joint pain / BP & Sugar follow-up',
      status: 'Intake Complete',
      waitTime: '2 min',
      isCurrent: true,
    },
    {
      patient_id: "PAT-SAMPLE1",
      token: 'CARD-102',
      name: 'Vikas Malhotra',
      age: 62,
      gender: 'Male',
      dept: 'Cardiology & General Medicine',
      priority: 'P2_URGENT' as TriagePriority,
      chiefComplaint: 'Uncontrolled hypertension 180/110 mmHg with headache',
      status: 'Ready in Room 203',
      waitTime: '6 min',
      isCurrent: false,
    },
    {
      patient_id: "PAT-SAMPLE2",
      token: 'AYU-039',
      name: 'Sunita Devi',
      age: 49,
      gender: 'Female',
      dept: 'AYUSH - Kayachikitsa',
      priority: 'P3_ROUTINE' as TriagePriority,
      chiefComplaint: 'Sandhigata Vata (Bilateral Knee OA) & Grahani Dosha',
      status: 'Consultation In Progress',
      waitTime: '8 min',
      isCurrent: false,
    },
    {
      patient_id: "PAT-SAMPLE3",
      token: 'PULM-017',
      name: 'Mohammad Irfan',
      age: 36,
      gender: 'Male',
      dept: 'Pulmonology',
      priority: 'P3_ROUTINE' as TriagePriority,
      chiefComplaint: 'Post-viral dry cough for 3 weeks, no hemoptysis',
      status: 'Waiting for Room 206',
      waitTime: '11 min',
      isCurrent: false,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto py-5 px-4 space-y-6">
      {/* Top Triage Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Avg Consultation Intake Time</p>
            <p className="text-2xl font-black text-white">2.4 min</p>
            <p className="text-[11px] text-emerald-400 font-semibold flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              78% time saved vs manual
            </p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Today's OPD Patients Handled</p>
            <p className="text-2xl font-black text-white">4,812</p>
            <p className="text-[11px] text-slate-400">Peak flow: 450 pts/hr</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">Red Flag Emergencies Intercepted</p>
            <p className="text-2xl font-black text-rose-300">18</p>
            <p className="text-[11px] text-rose-400/90 font-semibold">Priority 1 Triage triggered</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-medium">ABDM Digital Sync Rate</p>
            <p className="text-2xl font-black text-white">99.2%</p>
            <p className="text-[11px] text-indigo-400 font-semibold">FHIR R4 compliant</p>
          </div>
        </div>
      </div>

      {/* Critical Red Flag Alert Live Banner */}
      {hasRedFlag && activeRedFlag && (
        <div className="bg-rose-950/80 border-2 border-rose-500 rounded-2xl p-4 text-white shadow-xl flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-rose-300">
                ACTIVE TRIAGE ALERT: TOKEN {currentPatient.tokenNumber} ({currentPatient.name})
              </p>
              <p className="text-sm font-semibold">{activeRedFlag.alertMessage}</p>
              <p className="text-xs text-rose-200/90">{activeRedFlag.recommendedAction}</p>
            </div>
          </div>
          <span className="bg-rose-600 px-3 py-1.5 rounded-xl text-xs font-black tracking-wider uppercase">
            PRIORITY 1 - RESUSCITATION
          </span>
        </div>
      )}

      {/* Live OPD Queue Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center">
              <Activity className="w-4 h-4 mr-2 text-blue-400" />
              Live Hospital OPD Triage & Queue Feed
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Patients self-screened at MediKiosk terminals prioritized by clinical urgency
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead className="bg-slate-800 text-slate-400 font-semibold border-b border-slate-700">
              <tr>
                <th className="py-2.5 px-3">Token No.</th>
                <th className="py-2.5 px-3">Patient Name</th>
                <th className="py-2.5 px-3">Age / Sex</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Chief Symptom / Red Flag</th>
                <th className="py-2.5 px-3">Triage Tier</th>
                <th className="py-2.5 px-3">Wait Time</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {displayPatients.map((item, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-slate-800/40 transition cursor-pointer ${
                    item.isCurrent ? 'bg-blue-600/10 font-medium' : ''
                  }`}
                  onClick={() => onSelectPatient(item.patient_id)}
                >
                  <td className="py-3 px-3 font-mono font-bold text-blue-300">{item.token}</td>
                  <td className="py-3 px-3 font-semibold text-white">{item.name}</td>
                  <td className="py-3 px-3 text-slate-400">{item.age}Y / {item.gender}</td>
                  <td className="py-3 px-3 text-slate-300">{item.dept}</td>
                  <td className="py-3 px-3 text-slate-200 max-w-xs truncate">{item.chiefComplaint}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        item.priority === 'P1_EMERGENCY'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : item.priority === 'P2_URGENT'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      }`}
                    >
                      {item.priority.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-400">{item.waitTime}</td>
                  <td className="py-3 px-3">
                    <span className="text-emerald-400 flex items-center">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
