import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { AuthModule } from './components/AuthModule';
import { HealthTracker } from './components/HealthTracker';
import { MedicationModule } from './components/MedicationModule';
import { NutritionModule } from './components/NutritionModule';
import { MedicalRecordsModule } from './components/MedicalRecordsModule';
import { AiAssistantModule } from './components/AiAssistantModule';
import { EmergencyModule } from './components/EmergencyModule';
import { EducationAcademyModule } from './components/EducationAcademyModule';
import { EducationModule } from './components/EducationModule';
import { CommunityPlatformModule } from './components/CommunityPlatformModule';
import { AnalyticsModule } from './components/AnalyticsModule';
import { PortalsModule } from './components/PortalsModule';
import { DoctorPortalModule } from './components/DoctorPortalModule';
import { HospitalPortalModule } from './components/HospitalPortalModule';
import { ToolboxModule } from './components/ToolboxModule';
import { DailyCheckinModule } from './components/DailyCheckinModule';
import { PainCrisisManager } from './components/PainCrisisManager';
import { AppointmentManagementModule } from './components/AppointmentManagementModule';
import { CaregiverPortalModule } from './components/CaregiverPortalModule';
import { AdminConsoleModule } from './components/AdminConsoleModule';
import { FloatingAiWidget } from './components/FloatingAiWidget';
import { EmergencyTopBanner } from './components/EmergencyTopBanner';
import { EmergencySosModal } from './components/EmergencySosModal';

const MainLayout: React.FC = () => {
  const { activeTab } = useApp();

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'auth':
        return <AuthModule />;
      case 'health':
        return <HealthTracker />;
      case 'crisis':
        return <PainCrisisManager />;
      case 'medication':
        return <MedicationModule />;
      case 'nutrition':
        return <NutritionModule />;
      case 'checkin':
        return <DailyCheckinModule />;
      case 'records':
        return <MedicalRecordsModule />;
      case 'ai':
        return <AiAssistantModule />;
      case 'emergency':
        return <EmergencyModule />;
      case 'education':
        return <EducationAcademyModule />;
      case 'community':
        return <CommunityPlatformModule />;
      case 'analytics':
        return <AnalyticsModule />;
      case 'portals':
        return <PortalsModule />;
      case 'doctor-portal':
        return <DoctorPortalModule />;
      case 'hospital-portal':
        return <HospitalPortalModule />;
      case 'appointments':
        return <AppointmentManagementModule />;
      case 'caregiver-portal':
        return <CaregiverPortalModule />;
      case 'admin-console':
        return <AdminConsoleModule />;
      case 'toolbox':
        return <ToolboxModule />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/90 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors flex flex-col">
      <EmergencyTopBanner />
      <Header />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar />
        <main className="flex-1 p-3.5 sm:p-5 md:p-6 overflow-y-auto min-w-0">
          {renderActiveTab()}
        </main>
      </div>

      <FloatingAiWidget />
      <EmergencySosModal />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </AuthProvider>
  );
}
