export const safeNextPath = (raw) => {
  if (!raw || typeof raw !== 'string') return '';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '';
  return raw;
};

export const getCheckoutPath = ({ type = 'membership', plan = '', courseId = '' } = {}) => {
  const params = new URLSearchParams();
  params.set('type', type);
  if (plan) params.set('plan', plan);
  if (courseId) params.set('courseId', courseId);
  return `/student/checkout?${params.toString()}`;
};

export const loginWithNext = (targetPath) =>
  `/login?next=${encodeURIComponent(targetPath)}`;
