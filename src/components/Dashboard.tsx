import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DashboardWidgetId } from '../types';

// Import Command Center Widgets
import { GreetingEmergencyWidget } from './dashboard/GreetingEmergencyWidget';
import { HealthScoreWidget } from './dashboard/HealthScoreWidget';
import { HydrationRingWidget } from './dashboard/HydrationRingWidget';
import { PainLevelWidget } from './dashboard/PainLevelWidget';
import { MedicationStatusWidget } from './dashboard/MedicationStatusWidget';
import { VitalsSleepMoodWidget } from './dashboard/VitalsSleepMoodWidget';
import { WeatherPublicHealthWidget } from './dashboard/WeatherPublicHealthWidget';
import { AppointmentsRemindersWidget } from './dashboard/AppointmentsRemindersWidget';
import { LabTrendsWidget } from './dashboard/LabTrendsWidget';
import { DailyChecklistWidget } from './dashboard/DailyChecklistWidget';
import { AiSummaryTipsWidget } from './dashboard/AiSummaryTipsWidget';
import { ProgressChartsWidget } from './dashboard/ProgressChartsWidget';
import { ActivityTimelineWidget } from './dashboard/ActivityTimelineWidget';
import { StreaksAchievementsWidget } from './dashboard/StreaksAchievementsWidget';
import { WidgetCustomizerModal } from './dashboard/WidgetCustomizerModal';

export const Dashboard: React.FC = () => {
  const { widgetOrder, hiddenWidgets } = useApp();
  const [isCustomizerOpen, setIsCustomizerOpen] = useState(false);

  // Widget Registry Mapping
  const renderWidget = (id: DashboardWidgetId) => {
    if (hiddenWidgets.includes(id)) return null;

    switch (id) {
      case 'greeting_emergency':
        return <GreetingEmergencyWidget key={id} onOpenCustomizer={() => setIsCustomizerOpen(true)} />;
      case 'health_score':
        return <HealthScoreWidget key={id} />;
      case 'hydration_ring':
        return <HydrationRingWidget key={id} />;
      case 'pain_level':
        return <PainLevelWidget key={id} />;
      case 'medications':
        return <MedicationStatusWidget key={id} />;
      case 'vitals_sleep_mood':
        return <VitalsSleepMoodWidget key={id} />;
      case 'weather_public_health':
        return <WeatherPublicHealthWidget key={id} />;
      case 'appointments_reminders':
        return <AppointmentsRemindersWidget key={id} />;
      case 'lab_trends':
        return <LabTrendsWidget key={id} />;
      case 'daily_checklist':
        return <DailyChecklistWidget key={id} />;
      case 'ai_summary_tips':
        return <AiSummaryTipsWidget key={id} />;
      case 'progress_charts':
        return <ProgressChartsWidget key={id} />;
      case 'activity_timeline':
        return <ActivityTimelineWidget key={id} />;
      case 'streaks_achievements':
        return <StreaksAchievementsWidget key={id} />;
      default:
        return null;
    }
  };

  return (
    <div id="patient-dashboard-command-center" className="space-y-5 pb-16 animate-in fade-in duration-300">
      {/* Grid of Dynamic Rearrangeable Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {widgetOrder.map((widgetId) => {
          // Greeting & Emergency takes full row
          if (widgetId === 'greeting_emergency') {
            return (
              <div key={widgetId} className="col-span-1 md:col-span-2 lg:col-span-3">
                {renderWidget(widgetId)}
              </div>
            );
          }

          // Progress charts take 2 columns on wide screens
          if (widgetId === 'progress_charts' || widgetId === 'ai_summary_tips') {
            return (
              <div key={widgetId} className="col-span-1 md:col-span-2">
                {renderWidget(widgetId)}
              </div>
            );
          }

          // Standard 1-column card on desktop
          return (
            <div key={widgetId} className="col-span-1">
              {renderWidget(widgetId)}
            </div>
          );
        })}
      </div>

      {/* Widget Layout Rearrange & Toggle Modal */}
      <WidgetCustomizerModal
        isOpen={isCustomizerOpen}
        onClose={() => setIsCustomizerOpen(false)}
      />
    </div>
  );
};
