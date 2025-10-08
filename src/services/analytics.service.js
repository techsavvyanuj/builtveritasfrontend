import { projectAPI } from './project.service';
import { bidAPI } from './bid.service';
import { vendorProjectPlanAPI } from './vendorProjectPlan.service';

export const analyticsService = {
  // Get client analytics data
  async getClientAnalytics() {
    try {
      // Fetch all projects for the client (uses auth token)
      const projectsResponse = await projectAPI.getClientProjects();
      // Extract projects from the nested data structure
      const responseData = projectsResponse.data || projectsResponse;
      const projects = responseData.projects || responseData;
      
      // Ensure projects is an array
      if (!Array.isArray(projects)) {
        throw new Error('Invalid projects data format');
      }
      
      // Fetch bids for all projects
      const projectBids = {};
      for (const project of projects) {
        try {
          const bidsResponse = await bidAPI.getProjectBids(project._id);
          projectBids[project._id] = bidsResponse.data || bidsResponse || [];
        } catch (error) {
          projectBids[project._id] = [];
        }
      }

      // Fetch project plans for all projects (with parallel processing)
      const projectPlans = {};
      if (projects.length > 0) {
        // Use Promise.allSettled to fetch all plans in parallel
        const planPromises = projects.map(async (project) => {
          try {
            const plansResponse = await vendorProjectPlanAPI.getProjectPlans(project._id);
            const plans = plansResponse.data?.docs || plansResponse.data || [];
            return { projectId: project._id, plan: plans.length > 0 ? plans[0] : null };
          } catch (error) {
            console.error(`Error fetching plans for project ${project._id}:`, error);
            return { projectId: project._id, plan: null };
          }
        });

        const planResults = await Promise.allSettled(planPromises);
        planResults.forEach((result) => {
          if (result.status === 'fulfilled') {
            projectPlans[result.value.projectId] = result.value.plan;
          }
        });
      }

      // Add project plans to projects
      const projectsWithPlans = projects.map(project => ({
        ...project,
        projectPlan: projectPlans[project._id]
      }));

      // Calculate analytics based on project status and bid state
      const analytics = this.calculateProjectAnalytics(projectsWithPlans, projectBids);
      
      return analytics;
    } catch (error) {
      throw error;
    }
  },

  // Calculate project analytics based on status and bid state
  calculateProjectAnalytics(projects, projectBids) {
    const total = projects.length;
    
    // Active Projects = IN_PROGRESS status
    const active = projects.filter((p) => {
      const status = p.status?.current || p.status;
      return status === 'IN_PROGRESS';
    }).length;
    
    // Completed = COMPLETED status
    const completed = projects.filter((p) => {
      const status = p.status?.current || p.status;
      return status === 'COMPLETED';
    }).length;
    
    // On Hold = OPEN (published but not bid) OR ON_HOLD status
    const onHold = projects.filter((p) => {
      const status = p.status?.current || p.status;
      const bids = projectBids[p._id];
      
      // If project is ON_HOLD, it's on hold
      if (status === 'ON_HOLD') return true;
      
      // If project is OPEN but has no bids (or bids is undefined), it's on hold
      if (status === 'OPEN' && (!bids || !Array.isArray(bids) || bids.length === 0)) return true;
      
      // If project is DRAFT, it's on hold
      if (status === 'DRAFT') return true;
      
      return false;
    }).length;

    // Calculate total budget
    const totalBudget = projects.reduce((sum, project) => {
      const budget = project.budget?.range?.max || 0;
      return sum + budget;
    }, 0);

    // Calculate average completion from projects that have progress
    const projectsWithProgress = projects.filter(p => p.progress !== undefined);
    const avgCompletion = projectsWithProgress.length > 0 
      ? Math.round(projectsWithProgress.reduce((sum, p) => sum + (p.progress || 0), 0) / projectsWithProgress.length)
      : 0;

    // Calculate on-time delivery (simplified - could be more complex)
    const completedProjects = projects.filter(p => p.status?.current === 'COMPLETED');
    const onTimeProjects = completedProjects.filter(p => {
      if (!p.timeline?.expectedDuration || !p.metadata?.updatedAt) return false;
      // Simple check - if completed before expected end date
      return true; // This would need actual completion date logic
    });
    const onTimeDelivery = completedProjects.length > 0 
      ? Math.round((onTimeProjects.length / completedProjects.length) * 100)
      : 0;

    return {
      totalProjects: total,
      activeProjects: active,
      completedProjects: completed,
      onHoldProjects: onHold,
      totalBudget: totalBudget,
      avgCompletion: avgCompletion,
      onTimeDelivery: onTimeDelivery,
      projects: projects,
      projectBids: projectBids
    };
  },

  // Get project status breakdown
  getProjectStatusBreakdown(projects) {
    const statusCounts = {
      DRAFT: 0,
      OPEN: 0,
      IN_REVIEW: 0,
      IN_PROGRESS: 0,
      ON_HOLD: 0,
      COMPLETED: 0,
      CANCELLED: 0
    };

    projects.forEach(project => {
      const status = project.status?.current || 'UNKNOWN';
      if (statusCounts.hasOwnProperty(status)) {
        statusCounts[status]++;
      }
    });

    return statusCounts;
  },

  // Get project type breakdown
  getProjectTypeBreakdown(projects) {
    const typeCounts = {
      residential: 0,
      commercial: 0,
      industrial: 0,
      infrastructure: 0
    };

    projects.forEach(project => {
      const type = project.projectType || 'unknown';
      if (typeCounts.hasOwnProperty(type)) {
        typeCounts[type]++;
      }
    });

    return typeCounts;
  }
};
