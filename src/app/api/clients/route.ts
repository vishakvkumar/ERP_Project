import { NextRequest, NextResponse } from 'next/server';
import { erpStore } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || 'tenant-demo';
    const userRole = (request.headers.get('x-user-role') as any) || 'company_admin';
    const clientId = request.headers.get('x-client-id') || undefined;

    const clients = erpStore.getClients(tenantId, userRole, clientId);
    return NextResponse.json({
      success: true,
      data: clients,
      message: 'Clients fetched successfully'
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Error fetching clients'
    }, { status: error.message?.includes('403') ? 403 : 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const tenantId = request.headers.get('x-tenant-id') || 'tenant-demo';
    const body = await request.json();

    const actor = {
      id: 'user-admin-demo',
      email: 'admin@demo.com',
      fullName: 'Sophia Sterling',
      role: 'company_admin' as const,
      isActive: true
    };

    const newClient = erpStore.createClient(tenantId, body, actor);
    return NextResponse.json({
      success: true,
      data: newClient,
      message: 'Client created successfully'
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Error creating client'
    }, { status: 500 });
  }
}
