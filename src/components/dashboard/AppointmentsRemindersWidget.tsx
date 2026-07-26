import React from 'react';
import { useApp } from '../../context/AppContext';
import { Calendar, Syringe, ShieldCheck, Clock, ArrowRight, AlertCircle } from 'lucide-react';

export const AppointmentsRemindersWidget: React.FC = () => {
  const { appointments, preventiveReminders, setActiveTab } = useApp();

  const nextAppointment = appointments.find((a) => a.status === 'upcoming') || appointments[0];

  return (
    <div id="widget-appointments-reminders" className="bg-white dark:bg-slate-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Clinic & Reminders</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Appointments, Transfusion & Vaccines</p>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('doctors')}
          className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
        >
          View All <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Upcoming Appointment Card */}
      {nextAppointment && (
        <div className="p-3.5 rounded-xl bg-teal-50/60 dark:bg-teal-950/30 border border-teal-100 dark:border-teal-900/50 my-1">
          <div className="flex items-center justify-between text-xs text-teal-800 dark:text-teal-300 font-bold mb-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" /> Next Haematology Clinic
            </span>
            <span className="bg-teal-200 dark:bg-teal-900 text-teal-900 dark:text-teal-200 px-2 py-0.5 rounded text-[10px]">
              {nextAppointment.appointmentDate}
            </span>
          </div>
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">{nextAppointment.title}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {nextAppointment.doctorName} • {nextAppointment.hospitalName}
          </p>
        </div>
      )}

      {/* Transfusion & Vaccination Reminders */}
      <div className="mt-3 space-y-2">
        <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          Preventive Care Reminders
        </h4>

        {preventiveReminders.map((rem) => (
          <div
            key={rem.id}
            className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
              rem.category === 'transfusion'
                ? 'bg-rose-50/50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                : 'bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800/60'
            }`}
          >
            <div className="flex items-center gap-2">
              {rem.category === 'transfusion' ? (
                <div className="p-1.5 rounded-lg bg-rose-100 dark:bg-rose-900/60 text-rose-600 dark:text-rose-400">
                  <Syringe className="w-4 h-4" />
                </div>
              ) : (
                <div className="p-1.5 rounded-lg bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
              )}
              <div>
                <p className="font-bold text-slate-800 dark:text-slate-200">{rem.title}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{rem.notes}</p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                  rem.status === 'due'
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                Due: {rem.dueDate}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
