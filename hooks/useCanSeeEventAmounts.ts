import { useAppSelector } from '../store/hooks';
import { selectHasPermission } from '../store/slices/authSlice';

/** Rupee amounts on events (analysis, totals, reports) are for this permission or marketing.admin; everyone else sees percentages only. */
export const useCanSeeEventAmounts = () => {
  const viewer = useAppSelector(selectHasPermission('marketing.view_event_amounts'));
  const admin = useAppSelector(selectHasPermission('marketing.admin'));
  return viewer || admin;
};
