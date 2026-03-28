import { getAuthUser } from '@/lib/middleware';
import { apiResponse, apiError } from '@/lib/utils';

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) return apiError('Unauthorized', 401);
    return apiResponse({ user });
  } catch {
    return apiError('Server error', 500);
  }
}
