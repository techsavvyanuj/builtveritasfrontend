// Import projects to calculate real counts
import { projects } from './Projects';

// Calculate analytics data based on actual project status
const calculateAnalyticsData = () => {
  const total = projects.length;
  
  // Active Projects = IN_PROGRESS status
  const active = projects.filter((p) => p.status === "In Progress").length;
  
  // Completed = COMPLETED status  
  const completed = projects.filter((p) => p.status === "Completed").length;
  
  // On Hold = OPEN (published but not bid) OR ON_HOLD status
  const onHold = projects.filter((p) => 
    p.status === "On Hold" || 
    p.status === "Open" || 
    p.status === "Draft"
  ).length;

  // Calculate total budget from projects
  const totalBudget = projects.reduce((sum, project) => {
    const budget = parseFloat(project.budget.replace('L', '')) * 100000; // Convert L to actual amount
    return sum + budget;
  }, 0);

  return {
    totalProjects: total,
    activeProjects: active,
    completedProjects: completed,
    onHoldProjects: onHold,
    totalBudget: totalBudget,
    avgCompletion: 78, // This could be calculated from actual progress data
    onTimeDelivery: 94, // This could be calculated from actual delivery data
  };
};

export const analyticsData = calculateAnalyticsData();
