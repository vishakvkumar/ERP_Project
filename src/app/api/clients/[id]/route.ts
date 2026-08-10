import { NextRequest, NextResponse } from 'next/server';
import { erpStore } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || 'tenant-demo';
    const userRole = (request.headers.get('x-user-role') as any) || 'company_admin';
    const clientId = request.headers.get('x-client-id') || undefined;

    const client = erpStore.getClientById(params.id, tenantId, userRole, clientId);
    if (!client) {
      return NextResponse.json({
        success: false,
        message: 'Client not found'
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: client,
      message: 'Client retrieved successfully'
    });
  } catch (error: any) {
    const is403 = error.message?.includes('403');
    return NextResponse.json({
      success: false,
      message: error.message || 'Access Denied'
    }, { status: is403 ? 403 : 500 });
  }
}
