import { NextRequest, NextResponse } from 'next/server';
import { erpStore } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || 'tenant-demo';
    const userRole = (request.headers.get('x-user-role') as any) || 'company_admin';
    const userId = request.headers.get('x-user-id') || 'user-admin-demo';
    const clientId = request.headers.get('x-client-id') || undefined;

    const projects = erpStore.getProjects(tenantId, userRole, userId, clientId);
    return NextResponse.json({
      success: true,
      data: projects,
      message: 'Projects retrieved successfully'
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Error fetching projects'
    }, { status: 500 });
  }
}
