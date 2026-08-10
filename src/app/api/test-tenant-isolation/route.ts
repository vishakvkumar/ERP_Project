import { NextRequest, NextResponse } from 'next/server';
import { erpStore } from '@/lib/db';

export async function GET(request: NextRequest) {
  const testResults: Array<{ name: string; passed: boolean; details: string }> = [];

  // Test 1: Tenant 1 (Demo) trying to access Tenant 2 (Apex) Client
  try {
    const tenant1Id = 'tenant-demo';
    const targetTenant2ClientId = 'client-apex-one';
    
    erpStore.getClientById(targetTenant2ClientId, tenant1Id, 'company_admin');
    
    testResults.push({
      name: 'Cross-Tenant Client Isolation Guard',
      passed: false,
      details: 'FAIL: Tenant 1 user successfully read Tenant 2 client data! Tenant boundary breached!'
    });
  } catch (err: any) {
    const is403 = err.message?.includes('403');
    testResults.push({
      name: 'Cross-Tenant Client Isolation Guard',
      passed: is403,
      details: is403 
        ? 'PASS: Caught 403 Forbidden when Tenant 1 tried to access Tenant 2 Client.' 
        : `FAIL: Unexpected error: ${err.message}`
    });
  }

  // Test 2: Tenant 1 trying to access Tenant 2 Project
  try {
    const tenant1Id = 'tenant-demo';
    const targetTenant2ProjectId = 'proj-apex-pos';

    erpStore.getProjectById(targetTenant2ProjectId, tenant1Id, 'company_admin');

    testResults.push({
      name: 'Cross-Tenant Project Isolation Guard',
      passed: false,
      details: 'FAIL: Tenant 1 user successfully read Tenant 2 project data!'
    });
  } catch (err: any) {
    const is403 = err.message?.includes('403');
    testResults.push({
      name: 'Cross-Tenant Project Isolation Guard',
      passed: is403,
      details: is403 
        ? 'PASS: Caught 403 Forbidden when Tenant 1 tried to access Tenant 2 Project.' 
        : `FAIL: Unexpected error: ${err.message}`
    });
  }

  // Test 3: Client role data scoping
  try {
    const tenant1Id = 'tenant-demo';
    const clientUserClientId = 'client-abc-corp';

    const clientProjects = erpStore.getProjects(tenant1Id, 'client', 'user-client-demo', clientUserClientId);
    const leakedProjects = clientProjects.filter(p => p.clientId !== clientUserClientId);

    testResults.push({
      name: 'Client Role Project Scoping',
      passed: leakedProjects.length === 0 && clientProjects.length > 0,
      details: leakedProjects.length === 0 
        ? `PASS: Client role returned ${clientProjects.length} owned project(s) and 0 leaked projects.` 
        : `FAIL: Client role returned ${leakedProjects.length} project(s) belonging to other clients!`
    });
  } catch (err: any) {
    testResults.push({
      name: 'Client Role Project Scoping',
      passed: false,
      details: `FAIL: Error executing client scoping test: ${err.message}`
    });
  }

  // Test 4: Forged Tenant ID Payload Sanitization
  try {
    const authenticatedTenant = 'tenant-demo';
    const actor = {
      id: 'user-admin-demo',
      email: 'admin@demo.com',
      fullName: 'Sophia Sterling',
      role: 'company_admin' as const,
      isActive: true
    };

    // Client created with forged tenantId parameter
    const createdClient = erpStore.createClient(authenticatedTenant, {
      companyName: 'Sanitization Test Client',
      tenantId: 'FORGED_TENANT_ID_ATTEMPT' as any
    }, actor);

    const isSanitized = createdClient.tenantId === authenticatedTenant;

    testResults.push({
      name: 'Forged tenant_id Payload Sanitization',
      passed: isSanitized,
      details: isSanitized 
        ? `PASS: Forged tenant_id was discarded and replaced with authenticated context [${authenticatedTenant}].` 
        : `FAIL: Forged tenant_id [${createdClient.tenantId}] was accepted!`
    });
  } catch (err: any) {
    testResults.push({
      name: 'Forged tenant_id Payload Sanitization',
      passed: false,
      details: `FAIL: Error in payload sanitization test: ${err.message}`
    });
  }

  const allPassed = testResults.every(t => t.passed);

  return NextResponse.json({
    success: allPassed,
    summary: allPassed 
      ? 'ALL TENANT ISOLATION SECURITY TESTS PASSED SUCCESSFULLY! ZERO CROSS-TENANT LEAKS DETECTED.' 
      : 'SECURITY TESTS FAILED! CHECK INDIVIDUAL TEST RESULTS.',
    testResults
  }, { status: allPassed ? 200 : 403 });
}
