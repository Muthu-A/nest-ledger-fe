export interface NotificationNavigationData {
  type?: string;
  route?: string;
  entityId?: string;
}

const allowedRoutes = [
  '/dashboard',
  '/income',
  '/expenses',
  '/investments',
  '/goals',
  '/bills',
  '/budget',
  '/ai-insights',
  '/reports',
  '/family',
];

export const notificationRoutes: Record<string, string> = {
  income_reminder: '/income',
  expense_reminder: '/expenses',
  investment_reminder: '/investments',
  goal_reminder: '/goals',
  bill_reminder: '/bills',
  budget_alert: '/budget',
  ai_insight: '/ai-insights',
  report_ready: '/reports',
  family_invitation: '/family',
};

export function validateRoute(route?: string): string {
  if (!route) return '/dashboard';
  // normalize
  const r = route.startsWith('/') ? route : `/${route}`;
  if (allowedRoutes.includes(r)) return r;
  // If route matches a known notification type mapping, return that
  const mapped = notificationRoutes[route as keyof typeof notificationRoutes];
  if (mapped) return mapped;
  // fallback
  return '/dashboard';
}

export function buildRouteWithEntity(route: string, entityId?: string): string {
  const valid = validateRoute(route);
  if (!entityId) return valid;
  // existing app uses query param id for entity-specific navigation in many pages
  const sep = valid.includes('?') ? '&' : '?';
  return `${valid}${sep}id=${encodeURIComponent(entityId)}`;
}

export function sanitizeDataForNavigation(data: NotificationNavigationData): NotificationNavigationData {
  // Minimal sanitation — ensure route is allowed
  const sanitizedRoute = validateRoute(data.route);
  return {
    type: data.type,
    route: sanitizedRoute,
    entityId: data.entityId,
  };
}
